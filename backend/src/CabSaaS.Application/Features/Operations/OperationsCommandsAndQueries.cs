using System.Text.Json;
using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Application.Common.Mapping;
using CabSaaS.Application.Common.Models;
using CabSaaS.Application.Common.Security;
using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;
using CabSaaS.Domain.Exceptions;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.Application.Features.Operations;

// --- DRIVER OPERATIONS ---
public record DriverSummaryDto(
    Guid DriverProfileId,
    Guid UserId,
    string FullName,
    string Email,
    string PhoneNumber,
    string LicenseNumber,
    string Status,
    double CurrentLat,
    double CurrentLng,
    double Heading,
    double RatingAverage,
    int TotalTrips,
    decimal WalletBalance,
    bool IsApproved,
    string? VehicleDisplay,
    string? PlateNumber,
    string? VehicleType,
    Guid? FleetOwnerId);

public record DriverEarningEntryDto(Guid Id, Guid? RideBookingId, string EntryType, decimal Amount, string Description, DateTime CreatedAtUtc);

public record DriverDashboardDto(
    DriverSummaryDto Profile,
    RideDto? ActiveRide,
    IReadOnlyList<RideDto> IncomingRequests,
    decimal TodayEarnings,
    decimal WeekEarnings,
    IReadOnlyList<DriverEarningEntryDto> RecentLedger);

public record ToggleDriverOnlineCommand(bool IsOnline, double? Lat = null, double? Lng = null) : IRequest<DriverSummaryDto>;

public class ToggleDriverOnlineHandler(IApplicationDbContext db, ICurrentUserService currentUser, IRideNotificationService notifier)
    : IRequestHandler<ToggleDriverOnlineCommand, DriverSummaryDto>
{
    public async Task<DriverSummaryDto> Handle(ToggleDriverOnlineCommand req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        var driver = await db.DriverProfiles.Include(d => d.User).Include(d => d.AssignedVehicle)
            .FirstOrDefaultAsync(d => d.UserId == uid, ct)
            ?? throw new NotFoundException("DriverProfile", uid);

        driver.Status = req.IsOnline ? DriverStatus.OnlineAvailable : DriverStatus.Offline;
        if (req.Lat.HasValue && req.Lng.HasValue)
        {
            driver.CurrentLat = req.Lat.Value;
            driver.CurrentLng = req.Lng.Value;
            driver.LastLocationAtUtc = DateTime.UtcNow;
        }

        await db.SaveChangesAsync(ct);
        await notifier.NotifyDriverLocationAsync(driver.TenantId, driver.Id, null, driver.CurrentLat, driver.CurrentLng, driver.Heading, ct);
        return ToDriverDto(driver);
    }

    internal static DriverSummaryDto ToDriverDto(DriverProfile d) => new(
        d.Id,
        d.UserId,
        d.User?.FullName ?? "Driver",
        d.User?.Email ?? string.Empty,
        d.User?.PhoneNumber ?? string.Empty,
        d.LicenseNumber,
        d.Status.ToString(),
        d.CurrentLat,
        d.CurrentLng,
        d.Heading,
        d.RatingAverage,
        d.TotalTrips,
        d.WalletBalance,
        d.IsApproved,
        d.AssignedVehicle is not null ? $"{d.AssignedVehicle.Make} {d.AssignedVehicle.Model}" : null,
        d.AssignedVehicle?.PlateNumber,
        d.AssignedVehicle?.VehicleType.ToString(),
        d.FleetOwnerId);
}

public record UpdateDriverLocationCommand(double Lat, double Lng, double Heading = 0, Guid? ActiveRideId = null) : IRequest<Unit>;

public class UpdateDriverLocationHandler(IApplicationDbContext db, ICurrentUserService currentUser, IRideNotificationService notifier)
    : IRequestHandler<UpdateDriverLocationCommand, Unit>
{
    public async Task<Unit> Handle(UpdateDriverLocationCommand req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        var driver = await db.DriverProfiles.FirstOrDefaultAsync(d => d.UserId == uid, ct)
            ?? throw new NotFoundException("DriverProfile", uid);

        driver.CurrentLat = req.Lat;
        driver.CurrentLng = req.Lng;
        driver.Heading = req.Heading;
        driver.LastLocationAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        await notifier.NotifyDriverLocationAsync(driver.TenantId, driver.Id, req.ActiveRideId, req.Lat, req.Lng, req.Heading, ct);
        return Unit.Value;
    }
}

public record GetDriverDashboardQuery : IRequest<DriverDashboardDto>;

public class GetDriverDashboardHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<GetDriverDashboardQuery, DriverDashboardDto>
{
    public async Task<DriverDashboardDto> Handle(GetDriverDashboardQuery req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        var driver = await db.DriverProfiles.Include(d => d.User).Include(d => d.AssignedVehicle)
            .FirstOrDefaultAsync(d => d.UserId == uid, ct)
            ?? throw new NotFoundException("DriverProfile", uid);

        var activeStatuses = new[] { RideStatus.DriverAssigned, RideStatus.DriverArriving, RideStatus.DriverArrived, RideStatus.InProgress };
        var activeRide = await db.RideBookings
            .Include(r => r.Passenger).Include(r => r.Driver).ThenInclude(d => d!.User).Include(r => r.Vehicle)
            .FirstOrDefaultAsync(r => r.DriverId == driver.Id && activeStatuses.Contains(r.Status), ct);

        var incoming = await db.RideBookings
            .Include(r => r.Passenger)
            .Where(r => r.DriverId == null && r.Status == RideStatus.SearchingDriver)
            .OrderByDescending(r => r.RequestedAtUtc)
            .Take(10)
            .ToListAsync(ct);

        var ledger = await db.DriverEarningLedgers
            .Where(l => l.DriverId == driver.Id)
            .OrderByDescending(l => l.CreatedAtUtc)
            .Take(20)
            .ToListAsync(ct);

        var todayStart = DateTime.UtcNow.Date;
        var weekStart = todayStart.AddDays(-7);

        return new DriverDashboardDto(
            ToggleDriverOnlineHandler.ToDriverDto(driver),
            activeRide?.ToDto(),
            incoming.Select(r => r.ToDto()).ToList(),
            ledger.Where(l => l.CreatedAtUtc >= todayStart && l.Amount > 0).Sum(l => l.Amount),
            ledger.Where(l => l.CreatedAtUtc >= weekStart && l.Amount > 0).Sum(l => l.Amount),
            ledger.Select(l => new DriverEarningEntryDto(l.Id, l.RideBookingId, l.EntryType.ToString(), l.Amount, l.Description, l.CreatedAtUtc)).ToList());
    }
}

// --- FLEET & ADMIN OPERATIONS ---
public record VehicleDto(Guid Id, Guid? FleetOwnerId, string VehicleType, string Make, string Model, int Year, string Color, string PlateNumber, int Seats, bool IsAc, bool IsActive);

public record GetVehiclesQuery : IRequest<IReadOnlyList<VehicleDto>>;

public class GetVehiclesHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<GetVehiclesQuery, IReadOnlyList<VehicleDto>>
{
    public async Task<IReadOnlyList<VehicleDto>> Handle(GetVehiclesQuery req, CancellationToken ct)
    {
        var query = db.Vehicles.AsNoTracking();
        if (currentUser.Role == UserRole.FleetOwner && currentUser.UserId.HasValue)
        {
            var fleet = await db.FleetOwnerProfiles.FirstOrDefaultAsync(f => f.UserId == currentUser.UserId.Value, ct);
            if (fleet is not null) query = query.Where(v => v.FleetOwnerId == fleet.Id);
        }

        return await query.OrderByDescending(v => v.CreatedAtUtc)
            .Select(v => new VehicleDto(v.Id, v.FleetOwnerId, v.VehicleType.ToString(), v.Make, v.Model, v.Year, v.Color, v.PlateNumber, v.Seats, v.IsAc, v.IsActive))
            .ToListAsync(ct);
    }
}

public record CreateVehicleCommand(VehicleType VehicleType, string Make, string Model, int Year, string Color, string PlateNumber, int Seats = 4, bool IsAc = true) : IRequest<VehicleDto>;

public class CreateVehicleHandler(IApplicationDbContext db, ICurrentUserService currentUser, ITenantContext tenantContext)
    : IRequestHandler<CreateVehicleCommand, VehicleDto>
{
    public async Task<VehicleDto> Handle(CreateVehicleCommand req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.FleetManage) && !currentUser.Permissions.Contains(Permissions.DriverManage))
            throw new ForbiddenException();

        var tid = currentUser.TenantId ?? tenantContext.TenantId ?? throw new ForbiddenException();
        Guid? fleetId = null;
        if (currentUser.Role == UserRole.FleetOwner && currentUser.UserId.HasValue)
        {
            fleetId = (await db.FleetOwnerProfiles.FirstOrDefaultAsync(f => f.UserId == currentUser.UserId.Value, ct))?.Id;
        }

        var vehicle = new Vehicle
        {
            TenantId = tid,
            FleetOwnerId = fleetId,
            VehicleType = req.VehicleType,
            Make = req.Make.Trim(),
            Model = req.Model.Trim(),
            Year = req.Year,
            Color = req.Color.Trim(),
            PlateNumber = req.PlateNumber.Trim().ToUpperInvariant(),
            Seats = req.Seats,
            IsAc = req.IsAc
        };
        db.Vehicles.Add(vehicle);
        await db.SaveChangesAsync(ct);

        return new VehicleDto(vehicle.Id, vehicle.FleetOwnerId, vehicle.VehicleType.ToString(), vehicle.Make, vehicle.Model, vehicle.Year, vehicle.Color, vehicle.PlateNumber, vehicle.Seats, vehicle.IsAc, vehicle.IsActive);
    }
}

public record GetDriversQuery : IRequest<IReadOnlyList<DriverSummaryDto>>;

public class GetDriversHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<GetDriversQuery, IReadOnlyList<DriverSummaryDto>>
{
    public async Task<IReadOnlyList<DriverSummaryDto>> Handle(GetDriversQuery req, CancellationToken ct)
    {
        var query = db.DriverProfiles.Include(d => d.User).Include(d => d.AssignedVehicle).AsNoTracking();
        if (currentUser.Role == UserRole.FleetOwner && currentUser.UserId.HasValue)
        {
            var fleet = await db.FleetOwnerProfiles.FirstOrDefaultAsync(f => f.UserId == currentUser.UserId.Value, ct);
            if (fleet is not null) query = query.Where(d => d.FleetOwnerId == fleet.Id);
        }

        var list = await query.OrderByDescending(d => d.Status == DriverStatus.OnlineAvailable).ThenBy(d => d.User!.FullName).ToListAsync(ct);
        return list.Select(ToggleDriverOnlineHandler.ToDriverDto).ToList();
    }
}

public record CreateDriverCommand(string FullName, string Email, string PhoneNumber, string LicenseNumber, string Password, Guid? AssignedVehicleId = null) : IRequest<DriverSummaryDto>;

public class CreateDriverHandler(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    ITenantContext tenantContext,
    IPasswordHasherService passwordHasher)
    : IRequestHandler<CreateDriverCommand, DriverSummaryDto>
{
    public async Task<DriverSummaryDto> Handle(CreateDriverCommand req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.DriverManage))
            throw new ForbiddenException();

        var tid = currentUser.TenantId ?? tenantContext.TenantId ?? throw new ForbiddenException();
        var emailNorm = req.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.TenantId == tid && u.Email.ToLower() == emailNorm, ct))
            throw new ConflictException("A user with this email already exists.");

        Guid? fleetId = null;
        if (currentUser.Role == UserRole.FleetOwner && currentUser.UserId.HasValue)
        {
            fleetId = (await db.FleetOwnerProfiles.FirstOrDefaultAsync(f => f.UserId == currentUser.UserId.Value, ct))?.Id;
        }

        var user = new User
        {
            TenantId = tid,
            FullName = req.FullName.Trim(),
            Email = emailNorm,
            PhoneNumber = req.PhoneNumber.Trim(),
            Role = UserRole.Driver,
            IsEmailVerified = true,
            IsPhoneVerified = true
        };
        user.PasswordHash = passwordHasher.HashPassword(user, req.Password);
        db.Users.Add(user);

        var profile = new DriverProfile
        {
            TenantId = tid,
            UserId = user.Id,
            User = user,
            FleetOwnerId = fleetId,
            AssignedVehicleId = req.AssignedVehicleId,
            LicenseNumber = req.LicenseNumber.Trim().ToUpperInvariant(),
            Status = DriverStatus.OnlineAvailable,
            CurrentLat = 37.7749 + (Random.Shared.NextDouble() - 0.5) * 0.03,
            CurrentLng = -122.4194 + (Random.Shared.NextDouble() - 0.5) * 0.03,
            IsApproved = true
        };
        db.DriverProfiles.Add(profile);
        await db.SaveChangesAsync(ct);

        if (req.AssignedVehicleId.HasValue)
        {
            profile.AssignedVehicle = await db.Vehicles.FirstOrDefaultAsync(v => v.Id == req.AssignedVehicleId.Value, ct);
        }

        return ToggleDriverOnlineHandler.ToDriverDto(profile);
    }
}

// --- LIVE DISPATCH BOARD ---
public record LiveDispatchBoardDto(
    IReadOnlyList<RideDto> UnassignedQueue,
    IReadOnlyList<RideDto> ActiveTrips,
    IReadOnlyList<RideDto> ScheduledTrips,
    IReadOnlyList<DriverSummaryDto> Drivers);

public record GetLiveDispatchBoardQuery : IRequest<LiveDispatchBoardDto>;

public class GetLiveDispatchBoardHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<GetLiveDispatchBoardQuery, LiveDispatchBoardDto>
{
    public async Task<LiveDispatchBoardDto> Handle(GetLiveDispatchBoardQuery req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.DispatchView))
            throw new ForbiddenException();

        var rides = await db.RideBookings
            .Include(r => r.Passenger)
            .Include(r => r.Driver).ThenInclude(d => d!.User)
            .Include(r => r.Vehicle)
            .OrderByDescending(r => r.RequestedAtUtc)
            .Take(80)
            .ToListAsync(ct);

        var drivers = await db.DriverProfiles
            .Include(d => d.User)
            .Include(d => d.AssignedVehicle)
            .ToListAsync(ct);

        var activeSet = new[] { RideStatus.DriverAssigned, RideStatus.DriverArriving, RideStatus.DriverArrived, RideStatus.InProgress };

        return new LiveDispatchBoardDto(
            rides.Where(r => r.Status is RideStatus.Requested or RideStatus.SearchingDriver).Select(r => r.ToDto()).ToList(),
            rides.Where(r => activeSet.Contains(r.Status)).Select(r => r.ToDto()).ToList(),
            rides.Where(r => r.Status == RideStatus.ScheduledPending).Select(r => r.ToDto()).ToList(),
            drivers.Select(ToggleDriverOnlineHandler.ToDriverDto).ToList());
    }
}

// --- PRICING RULES & PROMOS ---
public record PricingRuleDto(
    Guid Id, string RideCategory, string VehicleType, string DisplayName, string Description,
    decimal BaseFare, decimal BaseDistanceKm, decimal PerKmRate, decimal PerMinuteRate,
    decimal MinimumFare, int? HourlyPackageHours, decimal? HourlyPackageFare,
    decimal OutstationDailyAllowance, decimal CancellationFee, decimal SurgeCapMultiplier,
    int EtaMinutesBaseline, int SeatCapacity, bool IsEnabled);

public record GetPricingRulesQuery : IRequest<IReadOnlyList<PricingRuleDto>>;

public class GetPricingRulesHandler(IApplicationDbContext db) : IRequestHandler<GetPricingRulesQuery, IReadOnlyList<PricingRuleDto>>
{
    public async Task<IReadOnlyList<PricingRuleDto>> Handle(GetPricingRulesQuery req, CancellationToken ct)
    {
        return await db.PricingRules.AsNoTracking().OrderBy(r => r.RideCategory).ThenBy(r => r.BaseFare)
            .Select(r => new PricingRuleDto(
                r.Id, r.RideCategory.ToString(), r.VehicleType.ToString(), r.DisplayName, r.Description,
                r.BaseFare, r.BaseDistanceKm, r.PerKmRate, r.PerMinuteRate, r.MinimumFare,
                r.HourlyPackageHours, r.HourlyPackageFare, r.OutstationDailyAllowance, r.CancellationFee,
                r.SurgeCapMultiplier, r.EtaMinutesBaseline, r.SeatCapacity, r.IsEnabled))
            .ToListAsync(ct);
    }
}

public record UpsertPricingRuleCommand(
    Guid? Id, RideCategory RideCategory, VehicleType VehicleType, string DisplayName, string Description,
    decimal BaseFare, decimal PerKmRate, decimal PerMinuteRate, decimal MinimumFare,
    int SeatCapacity = 4, bool IsEnabled = true) : IRequest<PricingRuleDto>;

public class UpsertPricingRuleHandler(IApplicationDbContext db, ICurrentUserService currentUser, ITenantContext tenantContext)
    : IRequestHandler<UpsertPricingRuleCommand, PricingRuleDto>
{
    public async Task<PricingRuleDto> Handle(UpsertPricingRuleCommand req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.TenantPricingManage))
            throw new ForbiddenException();

        var tid = currentUser.TenantId ?? tenantContext.TenantId ?? throw new ForbiddenException();
        PricingRule rule;
        if (req.Id.HasValue)
        {
            rule = await db.PricingRules.FirstOrDefaultAsync(r => r.Id == req.Id.Value, ct)
                ?? throw new NotFoundException("PricingRule", req.Id.Value);
        }
        else
        {
            rule = new PricingRule { TenantId = tid };
            db.PricingRules.Add(rule);
        }

        rule.RideCategory = req.RideCategory;
        rule.VehicleType = req.VehicleType;
        rule.DisplayName = req.DisplayName.Trim();
        rule.Description = req.Description.Trim();
        rule.BaseFare = req.BaseFare;
        rule.PerKmRate = req.PerKmRate;
        rule.PerMinuteRate = req.PerMinuteRate;
        rule.MinimumFare = req.MinimumFare;
        rule.SeatCapacity = req.SeatCapacity;
        rule.IsEnabled = req.IsEnabled;

        await db.SaveChangesAsync(ct);
        return new PricingRuleDto(
            rule.Id, rule.RideCategory.ToString(), rule.VehicleType.ToString(), rule.DisplayName, rule.Description,
            rule.BaseFare, rule.BaseDistanceKm, rule.PerKmRate, rule.PerMinuteRate, rule.MinimumFare,
            rule.HourlyPackageHours, rule.HourlyPackageFare, rule.OutstationDailyAllowance, rule.CancellationFee,
            rule.SurgeCapMultiplier, rule.EtaMinutesBaseline, rule.SeatCapacity, rule.IsEnabled);
    }
}

public record PromoCodeDto(Guid Id, string Code, string Title, string Description, string DiscountType, decimal DiscountValue, decimal? MaxDiscountAmount, decimal MinFareAmount, DateTime ValidUntilUtc, int UsedCount, int UsageLimit, bool IsActive);
public record GetPromoCodesQuery : IRequest<IReadOnlyList<PromoCodeDto>>;

public class GetPromoCodesHandler(IApplicationDbContext db) : IRequestHandler<GetPromoCodesQuery, IReadOnlyList<PromoCodeDto>>
{
    public async Task<IReadOnlyList<PromoCodeDto>> Handle(GetPromoCodesQuery req, CancellationToken ct)
    {
        return await db.PromoCodes.AsNoTracking().Where(p => p.IsActive)
            .Select(p => new PromoCodeDto(p.Id, p.Code, p.Title, p.Description, p.DiscountType.ToString(), p.DiscountValue, p.MaxDiscountAmount, p.MinFareAmount, p.ValidUntilUtc, p.UsedCount, p.UsageLimit, p.IsActive))
            .ToListAsync(ct);
    }
}

public record CreatePromoCodeCommand(string Code, string Title, string Description, PromoDiscountType DiscountType, decimal DiscountValue, decimal? MaxDiscountAmount, decimal MinFareAmount) : IRequest<PromoCodeDto>;

public class CreatePromoCodeHandler(IApplicationDbContext db, ICurrentUserService currentUser, ITenantContext tenantContext)
    : IRequestHandler<CreatePromoCodeCommand, PromoCodeDto>
{
    public async Task<PromoCodeDto> Handle(CreatePromoCodeCommand req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.TenantPricingManage))
            throw new ForbiddenException();

        var tid = currentUser.TenantId ?? tenantContext.TenantId ?? throw new ForbiddenException();
        var promo = new PromoCode
        {
            TenantId = tid,
            Code = req.Code.Trim().ToUpperInvariant(),
            Title = req.Title.Trim(),
            Description = req.Description.Trim(),
            DiscountType = req.DiscountType,
            DiscountValue = req.DiscountValue,
            MaxDiscountAmount = req.MaxDiscountAmount,
            MinFareAmount = req.MinFareAmount
        };
        db.PromoCodes.Add(promo);
        await db.SaveChangesAsync(ct);
        return new PromoCodeDto(promo.Id, promo.Code, promo.Title, promo.Description, promo.DiscountType.ToString(), promo.DiscountValue, promo.MaxDiscountAmount, promo.MinFareAmount, promo.ValidUntilUtc, promo.UsedCount, promo.UsageLimit, promo.IsActive);
    }
}

public record ServiceCityDto(Guid Id, string Name, string State, string Country, double CenterLat, double CenterLng, double RadiusKm, bool IsActive, IReadOnlyList<ServiceZoneDto> Zones);
public record ServiceZoneDto(Guid Id, string Name, string ZoneType, double CenterLat, double CenterLng, double RadiusKm, decimal SurgeMultiplier, decimal AirportSurcharge);
public record GetServiceCitiesQuery : IRequest<IReadOnlyList<ServiceCityDto>>;

public class GetServiceCitiesHandler(IApplicationDbContext db) : IRequestHandler<GetServiceCitiesQuery, IReadOnlyList<ServiceCityDto>>
{
    public async Task<IReadOnlyList<ServiceCityDto>> Handle(GetServiceCitiesQuery req, CancellationToken ct)
    {
        var cities = await db.ServiceCities.Include(c => c.Zones).AsNoTracking().ToListAsync(ct);
        return cities.Select(c => new ServiceCityDto(
            c.Id, c.Name, c.State, c.Country, c.CenterLat, c.CenterLng, c.RadiusKm, c.IsActive,
            c.Zones.Select(z => new ServiceZoneDto(z.Id, z.Name, z.ZoneType, z.CenterLat, z.CenterLng, z.RadiusKm, z.SurgeMultiplier, z.AirportSurcharge)).ToList())).ToList();
    }
}

public record AuditLogDto(Guid Id, string Action, string EntityName, string EntityId, string DetailsJson, DateTime CreatedAtUtc);
public record GetAuditLogsQuery : IRequest<IReadOnlyList<AuditLogDto>>;

public class GetAuditLogsHandler(IApplicationDbContext db, ICurrentUserService currentUser) : IRequestHandler<GetAuditLogsQuery, IReadOnlyList<AuditLogDto>>
{
    public async Task<IReadOnlyList<AuditLogDto>> Handle(GetAuditLogsQuery req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.TenantReportsView))
            throw new ForbiddenException();

        var tid = currentUser.TenantId;
        var query = db.AuditLogs.AsNoTracking();
        if (tid.HasValue) query = query.Where(a => a.TenantId == tid.Value);

        return await query.OrderByDescending(a => a.CreatedAtUtc).Take(50)
            .Select(a => new AuditLogDto(a.Id, a.Action, a.EntityName, a.EntityId, a.DetailsJson, a.CreatedAtUtc))
            .ToListAsync(ct);
    }
}
