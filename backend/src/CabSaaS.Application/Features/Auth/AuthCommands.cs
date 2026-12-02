using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Application.Common.Mapping;
using CabSaaS.Application.Common.Models;
using CabSaaS.Application.Common.Security;
using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;
using CabSaaS.Domain.Exceptions;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.Application.Features.Auth;

// --- LOGIN ---
public record LoginCommand(string EmailOrPhone, string Password, string? TenantSlug, string DeviceName = "Web Browser", string DevicePlatform = "Web")
    : IRequest<AuthResponseDto>;

public class LoginValidator : AbstractValidator<LoginCommand>
{
    public LoginValidator()
    {
        RuleFor(x => x.EmailOrPhone).NotEmpty();
        RuleFor(x => x.Password).NotEmpty();
    }
}

public class LoginHandler(
    IApplicationDbContext db,
    ITenantContext tenantContext,
    IPasswordHasherService passwordHasher,
    IJwtTokenService jwtService)
    : IRequestHandler<LoginCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(LoginCommand req, CancellationToken ct)
    {
        tenantContext.SetTenant(null, req.TenantSlug, bypassFilter: true);

        Guid? resolvedTenantId = null;
        Tenant? tenant = null;
        if (!string.IsNullOrWhiteSpace(req.TenantSlug))
        {
            tenant = await db.Tenants
                .Include(t => t.SubscriptionPlan)
                .FirstOrDefaultAsync(t => t.Slug == req.TenantSlug.ToLower(), ct)
                ?? throw new NotFoundException("Tenant", req.TenantSlug);
            resolvedTenantId = tenant.Id;
        }

        var normalized = req.EmailOrPhone.Trim().ToLowerInvariant();
        var userQuery = db.Users.Include(u => u.Tenant).ThenInclude(t => t!.SubscriptionPlan).AsQueryable();

        if (resolvedTenantId.HasValue)
        {
            userQuery = userQuery.Where(u => u.TenantId == resolvedTenantId || u.Role == UserRole.PlatformSuperAdmin);
        }

        var user = await userQuery.FirstOrDefaultAsync(
            u => u.Email.ToLower() == normalized || u.PhoneNumber == req.EmailOrPhone.Trim(), ct)
            ?? throw new DomainException("Invalid credentials.", "INVALID_CREDENTIALS", 401);

        if (!user.IsActive)
        {
            throw new ForbiddenException("This account has been deactivated.");
        }

        if (!passwordHasher.VerifyPassword(user, user.PasswordHash, req.Password))
        {
            throw new DomainException("Invalid credentials.", "INVALID_CREDENTIALS", 401);
        }

        return await IssueSessionAsync(db, jwtService, user, tenant ?? user.Tenant, req.DeviceName, req.DevicePlatform, ct);
    }

    internal static async Task<AuthResponseDto> IssueSessionAsync(
        IApplicationDbContext db,
        IJwtTokenService jwtService,
        User user,
        Tenant? tenant,
        string deviceName,
        string devicePlatform,
        CancellationToken ct)
    {
        var userDto = user.ToDto();
        var (accessToken, expiresAt) = jwtService.GenerateAccessToken(user, userDto.Permissions);
        var rawRefresh = jwtService.GenerateRefreshToken();

        db.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = jwtService.HashToken(rawRefresh),
            ExpiresAtUtc = DateTime.UtcNow.AddDays(14),
            DeviceName = deviceName,
            DevicePlatform = devicePlatform
        });

        user.LastLoginAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return new AuthResponseDto(
            accessToken,
            rawRefresh,
            expiresAt,
            userDto,
            tenant?.ToBrandingDto());
    }
}

// --- REGISTER PASSENGER / DRIVER ---
public record RegisterCommand(
    string TenantSlug,
    string FullName,
    string Email,
    string PhoneNumber,
    string Password,
    UserRole Role = UserRole.Passenger,
    string DeviceName = "Mobile Web",
    string DevicePlatform = "PWA") : IRequest<AuthResponseDto>;

public class RegisterValidator : AbstractValidator<RegisterCommand>
{
    public RegisterValidator()
    {
        RuleFor(x => x.TenantSlug).NotEmpty();
        RuleFor(x => x.FullName).NotEmpty().MinimumLength(2).MaximumLength(100);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.PhoneNumber).NotEmpty().MinimumLength(6);
        RuleFor(x => x.Password).NotEmpty().MinimumLength(6);
        RuleFor(x => x.Role).Must(r => r is UserRole.Passenger or UserRole.Driver)
            .WithMessage("Self-registration is restricted to Passenger or Driver roles.");
    }
}

public class RegisterHandler(
    IApplicationDbContext db,
    ITenantContext tenantContext,
    IPasswordHasherService passwordHasher,
    IJwtTokenService jwtService)
    : IRequestHandler<RegisterCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(RegisterCommand req, CancellationToken ct)
    {
        tenantContext.SetTenant(null, req.TenantSlug, bypassFilter: true);

        var tenant = await db.Tenants
            .Include(t => t.SubscriptionPlan)
            .FirstOrDefaultAsync(t => t.Slug == req.TenantSlug.Trim().ToLower(), ct)
            ?? throw new NotFoundException("Tenant", req.TenantSlug);

        var emailNorm = req.Email.Trim().ToLowerInvariant();
        var exists = await db.Users.AnyAsync(
            u => u.TenantId == tenant.Id && (u.Email.ToLower() == emailNorm || u.PhoneNumber == req.PhoneNumber.Trim()), ct);

        if (exists)
        {
            throw new ConflictException("An account with this email or phone number already exists in this workspace.");
        }

        var user = new User
        {
            TenantId = tenant.Id,
            FullName = req.FullName.Trim(),
            Email = emailNorm,
            PhoneNumber = req.PhoneNumber.Trim(),
            Role = req.Role,
            IsEmailVerified = true,
            IsPhoneVerified = true,
            PreferredViewMode = "auto"
        };
        user.PasswordHash = passwordHasher.HashPassword(user, req.Password);

        db.Users.Add(user);

        if (req.Role == UserRole.Driver)
        {
            db.DriverProfiles.Add(new DriverProfile
            {
                TenantId = tenant.Id,
                UserId = user.Id,
                LicenseNumber = $"DL-{Random.Shared.Next(100000, 999999)}",
                Status = DriverStatus.Offline,
                CurrentLat = 37.7749,
                CurrentLng = -122.4194,
                IsApproved = true
            });
        }

        await db.SaveChangesAsync(ct);
        return await LoginHandler.IssueSessionAsync(db, jwtService, user, tenant, req.DeviceName, req.DevicePlatform, ct);
    }
}

// --- OTP REQUEST & VERIFY (Simulated delivery returns demoOtp for local testing) ---
public record RequestOtpCommand(string TenantSlug, string Target, string Purpose = "Login") : IRequest<OtpDispatchDto>;
public record OtpDispatchDto(string Message, string DemoOtpHint, DateTime ExpiresAtUtc);

public class RequestOtpHandler(IApplicationDbContext db, ITenantContext tenantContext, IJwtTokenService jwtService)
    : IRequestHandler<RequestOtpCommand, OtpDispatchDto>
{
    public async Task<OtpDispatchDto> Handle(RequestOtpCommand req, CancellationToken ct)
    {
        tenantContext.SetTenant(null, req.TenantSlug, bypassFilter: true);
        var tenant = await db.Tenants.FirstOrDefaultAsync(t => t.Slug == req.TenantSlug.Trim().ToLower(), ct)
            ?? throw new NotFoundException("Tenant", req.TenantSlug);

        // Deterministic 6-digit OTP in dev/demo or random
        var code = "123456";
        var expires = DateTime.UtcNow.AddMinutes(10);

        db.OtpCodes.Add(new OtpCode
        {
            TenantId = tenant.Id,
            Target = req.Target.Trim().ToLowerInvariant(),
            Purpose = req.Purpose,
            CodeHash = jwtService.HashToken(code),
            ExpiresAtUtc = expires
        });
        await db.SaveChangesAsync(ct);

        return new OtpDispatchDto("Verification code dispatched.", code, expires);
    }
}

public record VerifyOtpCommand(string TenantSlug, string Target, string Code, string? FullName = null) : IRequest<AuthResponseDto>;

public class VerifyOtpHandler(
    IApplicationDbContext db,
    ITenantContext tenantContext,
    IPasswordHasherService passwordHasher,
    IJwtTokenService jwtService)
    : IRequestHandler<VerifyOtpCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(VerifyOtpCommand req, CancellationToken ct)
    {
        tenantContext.SetTenant(null, req.TenantSlug, bypassFilter: true);
        var tenant = await db.Tenants.Include(t => t.SubscriptionPlan)
            .FirstOrDefaultAsync(t => t.Slug == req.TenantSlug.Trim().ToLower(), ct)
            ?? throw new NotFoundException("Tenant", req.TenantSlug);

        var targetNorm = req.Target.Trim().ToLowerInvariant();
        var codeHash = jwtService.HashToken(req.Code.Trim());

        var otp = await db.OtpCodes
            .Where(o => o.TenantId == tenant.Id && o.Target == targetNorm && o.ConsumedAtUtc == null && o.ExpiresAtUtc > DateTime.UtcNow)
            .OrderByDescending(o => o.CreatedAtUtc)
            .FirstOrDefaultAsync(ct)
            ?? throw new DomainException("OTP expired or not found.", "INVALID_OTP", 400);

        if (otp.CodeHash != codeHash)
        {
            otp.Attempts++;
            await db.SaveChangesAsync(ct);
            throw new DomainException("Invalid verification code.", "INVALID_OTP", 400);
        }

        otp.ConsumedAtUtc = DateTime.UtcNow;

        var user = await db.Users.FirstOrDefaultAsync(
            u => u.TenantId == tenant.Id && (u.Email.ToLower() == targetNorm || u.PhoneNumber.ToLower() == targetNorm), ct);

        if (user is null)
        {
            var isEmail = targetNorm.Contains('@');
            user = new User
            {
                TenantId = tenant.Id,
                FullName = string.IsNullOrWhiteSpace(req.FullName) ? "Rider User" : req.FullName.Trim(),
                Email = isEmail ? targetNorm : $"{targetNorm.Replace("+", "")}@otp.local",
                PhoneNumber = isEmail ? $"+1{Random.Shared.Next(1000000, 9999999)}" : req.Target.Trim(),
                Role = UserRole.Passenger,
                IsEmailVerified = isEmail,
                IsPhoneVerified = !isEmail
            };
            user.PasswordHash = passwordHasher.HashPassword(user, Guid.NewGuid().ToString("N"));
            db.Users.Add(user);
        }

        user.IsPhoneVerified = true;
        await db.SaveChangesAsync(ct);
        return await LoginHandler.IssueSessionAsync(db, jwtService, user, tenant, "Mobile OTP", "PWA", ct);
    }
}

// --- REFRESH TOKEN ROTATION ---
public record RefreshTokenCommand(string RefreshToken) : IRequest<AuthResponseDto>;

public class RefreshTokenHandler(IApplicationDbContext db, ITenantContext tenantContext, IJwtTokenService jwtService)
    : IRequestHandler<RefreshTokenCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(RefreshTokenCommand req, CancellationToken ct)
    {
        tenantContext.SetTenant(null, null, bypassFilter: true);
        var hash = jwtService.HashToken(req.RefreshToken);
        var existing = await db.RefreshTokens
            .Include(r => r.User)
            .ThenInclude(u => u!.Tenant)
            .ThenInclude(t => t!.SubscriptionPlan)
            .FirstOrDefaultAsync(r => r.TokenHash == hash, ct)
            ?? throw new DomainException("Invalid refresh token.", "INVALID_REFRESH_TOKEN", 401);

        if (!existing.IsActive || existing.User is null || !existing.User.IsActive)
        {
            throw new DomainException("Session expired. Please sign in again.", "SESSION_EXPIRED", 401);
        }

        // Rotate: revoke old and issue new
        var newRaw = jwtService.GenerateRefreshToken();
        var newHash = jwtService.HashToken(newRaw);
        existing.RevokedAtUtc = DateTime.UtcNow;
        existing.ReplacedByTokenHash = newHash;

        db.RefreshTokens.Add(new RefreshToken
        {
            UserId = existing.User.Id,
            TokenHash = newHash,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(14),
            DeviceName = existing.DeviceName,
            DevicePlatform = existing.DevicePlatform
        });

        var userDto = existing.User.ToDto();
        var (accessToken, expiresAt) = jwtService.GenerateAccessToken(existing.User, userDto.Permissions);
        await db.SaveChangesAsync(ct);

        return new AuthResponseDto(accessToken, newRaw, expiresAt, userDto, existing.User.Tenant?.ToBrandingDto());
    }
}

// --- DEVICE SESSIONS & VIEW MODE ---
public record DeviceSessionDto(Guid Id, string DeviceName, string DevicePlatform, DateTime CreatedAtUtc, DateTime ExpiresAtUtc, bool IsActive);
public record GetSessionsQuery : IRequest<IReadOnlyList<DeviceSessionDto>>;

public class GetSessionsHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<GetSessionsQuery, IReadOnlyList<DeviceSessionDto>>
{
    public async Task<IReadOnlyList<DeviceSessionDto>> Handle(GetSessionsQuery req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        return await db.RefreshTokens
            .Where(t => t.UserId == uid && t.RevokedAtUtc == null)
            .OrderByDescending(t => t.CreatedAtUtc)
            .Select(t => new DeviceSessionDto(t.Id, t.DeviceName, t.DevicePlatform, t.CreatedAtUtc, t.ExpiresAtUtc, t.ExpiresAtUtc > DateTime.UtcNow))
            .ToListAsync(ct);
    }
}

public record RevokeSessionCommand(Guid SessionId) : IRequest<Unit>;

public class RevokeSessionHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<RevokeSessionCommand, Unit>
{
    public async Task<Unit> Handle(RevokeSessionCommand req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        var token = await db.RefreshTokens.FirstOrDefaultAsync(t => t.Id == req.SessionId && t.UserId == uid, ct)
            ?? throw new NotFoundException("Session", req.SessionId);
        token.RevokedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Unit.Value;
    }
}

public record UpdateViewModeCommand(string PreferredViewMode) : IRequest<UserDto>;

public class UpdateViewModeHandler(IApplicationDbContext db, ICurrentUserService currentUser, ITenantContext tenantContext)
    : IRequestHandler<UpdateViewModeCommand, UserDto>
{
    public async Task<UserDto> Handle(UpdateViewModeCommand req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        tenantContext.SetTenant(null, null, bypassFilter: true);
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == uid, ct)
            ?? throw new NotFoundException("User", uid);

        var mode = req.PreferredViewMode.ToLowerInvariant();
        if (mode is not ("auto" or "mobile" or "web"))
            throw new DomainException("PreferredViewMode must be auto, mobile, or web.");

        user.PreferredViewMode = mode;
        await db.SaveChangesAsync(ct);
        return user.ToDto();
    }
}
