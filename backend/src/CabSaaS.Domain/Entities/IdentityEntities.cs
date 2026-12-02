using CabSaaS.Domain.Common;
using CabSaaS.Domain.Enums;

namespace CabSaaS.Domain.Entities;

public class User : BaseEntity
{
    public Guid? TenantId { get; set; }
    public Tenant? Tenant { get; set; }

    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Passenger;
    public string PermissionsJson { get; set; } = "[]";
    public bool IsEmailVerified { get; set; }
    public bool IsPhoneVerified { get; set; }
    public string PreferredViewMode { get; set; } = "auto"; // auto | mobile | web
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime? LastLoginAtUtc { get; set; }

    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    public DriverProfile? DriverProfile { get; set; }
    public FleetOwnerProfile? FleetOwnerProfile { get; set; }
}

public class RefreshToken : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public DateTime ExpiresAtUtc { get; set; }
    public DateTime? RevokedAtUtc { get; set; }
    public string? ReplacedByTokenHash { get; set; }
    public string DeviceName { get; set; } = "Web Browser";
    public string DevicePlatform { get; set; } = "Web";
    public string? IpAddress { get; set; }
    public bool IsActive => RevokedAtUtc is null && DateTime.UtcNow < ExpiresAtUtc;
}

public class OtpCode : BaseEntity
{
    public Guid? TenantId { get; set; }
    public string Target { get; set; } = string.Empty;
    public string Purpose { get; set; } = "Login"; // Login | VerifyEmail | ResetPassword
    public string CodeHash { get; set; } = string.Empty;
    public DateTime ExpiresAtUtc { get; set; }
    public DateTime? ConsumedAtUtc { get; set; }
    public int Attempts { get; set; }
}
