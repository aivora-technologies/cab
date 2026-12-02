using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<SubscriptionPlan> SubscriptionPlans { get; }
    DbSet<Tenant> Tenants { get; }
    DbSet<User> Users { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<OtpCode> OtpCodes { get; }
    DbSet<ServiceCity> ServiceCities { get; }
    DbSet<ServiceZone> ServiceZones { get; }
    DbSet<PricingRule> PricingRules { get; }
    DbSet<FleetOwnerProfile> FleetOwnerProfiles { get; }
    DbSet<Vehicle> Vehicles { get; }
    DbSet<DriverProfile> DriverProfiles { get; }
    DbSet<CorporateAccount> CorporateAccounts { get; }
    DbSet<PromoCode> PromoCodes { get; }
    DbSet<RideBooking> RideBookings { get; }
    DbSet<RideStatusHistory> RideStatusHistories { get; }
    DbSet<PaymentTransaction> PaymentTransactions { get; }
    DbSet<DriverEarningLedger> DriverEarningLedgers { get; }
    DbSet<AuditLog> AuditLogs { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

public interface ITenantContext
{
    Guid? TenantId { get; }
    string? TenantSlug { get; }
    bool BypassTenantFilter { get; }
    void SetTenant(Guid? tenantId, string? slug = null, bool bypassFilter = false);
}

public interface ICurrentUserService
{
    Guid? UserId { get; }
    Guid? TenantId { get; }
    UserRole? Role { get; }
    string? Email { get; }
    bool IsAuthenticated { get; }
    IReadOnlyCollection<string> Permissions { get; }
}

public interface IJwtTokenService
{
    (string AccessToken, DateTime ExpiresAtUtc) GenerateAccessToken(User user, IEnumerable<string> permissions);
    string GenerateRefreshToken();
    string HashToken(string rawToken);
}

public record RouteQuoteResult(double DistanceKm, int DurationMin, IReadOnlyList<double[]> PolylinePoints, string Provider);

public interface IRoutingProvider
{
    Task<RouteQuoteResult> GetRouteAsync(double originLat, double originLng, double destLat, double destLng, CancellationToken ct = default);
}

public record PaymentCaptureResult(bool Success, string ProviderName, string ExternalTransactionId, string? FailureReason = null);

public interface IPaymentGateway
{
    string ProviderName { get; }
    Task<PaymentCaptureResult> ChargeAsync(decimal amount, string currencyCode, PaymentMethod method, string reference, CancellationToken ct = default);
}

public interface IRideNotificationService
{
    Task NotifyRideCreatedAsync(Guid tenantId, object rideSummary, CancellationToken ct = default);
    Task NotifyRideUpdatedAsync(Guid tenantId, Guid rideId, Guid passengerId, Guid? driverUserId, object rideSummary, CancellationToken ct = default);
    Task NotifyDriverLocationAsync(Guid tenantId, Guid driverId, Guid? activeRideId, double lat, double lng, double heading, CancellationToken ct = default);
}
