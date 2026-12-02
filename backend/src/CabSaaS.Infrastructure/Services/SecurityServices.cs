using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace CabSaaS.Infrastructure.Services;

public class TenantContext : ITenantContext
{
    public Guid? TenantId { get; private set; }
    public string? TenantSlug { get; private set; }
    public bool BypassTenantFilter { get; private set; }

    public void SetTenant(Guid? tenantId, string? slug = null, bool bypassFilter = false)
    {
        TenantId = tenantId;
        TenantSlug = slug;
        BypassTenantFilter = bypassFilter;
    }
}

public class PasswordHasherService : IPasswordHasherService
{
    private readonly PasswordHasher<User> _hasher = new();

    public string HashPassword(User user, string password) => _hasher.HashPassword(user, password);

    public bool VerifyPassword(User user, string hashedPassword, string providedPassword)
    {
        var result = _hasher.VerifyHashedPassword(user, hashedPassword, providedPassword);
        return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
    }
}

public class JwtTokenService(IConfiguration configuration) : IJwtTokenService
{
    public (string AccessToken, DateTime ExpiresAtUtc) GenerateAccessToken(User user, IEnumerable<string> permissions)
    {
        var secret = configuration["Jwt:Secret"] ?? "CabSaaS_Super_Secure_Signing_Key_Change_In_Production_2026!";
        var issuer = configuration["Jwt:Issuer"] ?? "CabSaaS.API";
        var audience = configuration["Jwt:Audience"] ?? "CabSaaS.Client";
        var expiryMinutes = int.TryParse(configuration["Jwt:ExpiryMinutes"], out var mins) ? mins : 120;

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expires = DateTime.UtcNow.AddMinutes(expiryMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Role, user.Role.ToString()),
            new("name", user.FullName)
        };

        if (user.TenantId.HasValue)
        {
            claims.Add(new("tenant_id", user.TenantId.Value.ToString()));
        }

        foreach (var perm in permissions)
        {
            claims.Add(new("permission", perm));
        }

        var token = new JwtSecurityToken(issuer, audience, claims, expires: expires, signingCredentials: creds);
        return (new JwtSecurityTokenHandler().WriteToken(token), expires);
    }

    public string GenerateRefreshToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(48);
        return Convert.ToBase64String(bytes);
    }

    public string HashToken(string rawToken)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
        return Convert.ToHexString(bytes);
    }
}
