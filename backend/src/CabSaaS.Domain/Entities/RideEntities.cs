using CabSaaS.Domain.Common;
using CabSaaS.Domain.Enums;

namespace CabSaaS.Domain.Entities;

public class CorporateAccount : TenantEntity
{
    public string CompanyName { get; set; } = string.Empty;
    public string EmailDomain { get; set; } = string.Empty;
    public decimal MonthlyBudget { get; set; }
    public decimal UsedBudget { get; set; }
    public string BillingEmail { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

public class PromoCode : TenantEntity
{
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public PromoDiscountType DiscountType { get; set; }
    public decimal DiscountValue { get; set; }
    public decimal? MaxDiscountAmount { get; set; }
    public decimal MinFareAmount { get; set; }
    public DateTime ValidFromUtc { get; set; } = DateTime.UtcNow.AddDays(-1);
    public DateTime ValidUntilUtc { get; set; } = DateTime.UtcNow.AddMonths(6);
    public int UsageLimit { get; set; } = 1000;
    public int UsedCount { get; set; }
    public bool IsActive { get; set; } = true;
}

public class RideBooking : TenantEntity
{
    public string BookingReference { get; set; } = string.Empty;
    public Guid PassengerId { get; set; }
    public User? Passenger { get; set; }
    public Guid? DriverId { get; set; }
    public DriverProfile? Driver { get; set; }
    public Guid? VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }
    public Guid? CorporateAccountId { get; set; }
    public CorporateAccount? CorporateAccount { get; set; }
    public Guid? ServiceCityId { get; set; }
    public ServiceCity? ServiceCity { get; set; }

    public RideCategory Category { get; set; }
    public VehicleType VehicleType { get; set; }
    public RideStatus Status { get; set; } = RideStatus.Requested;

    public string PickupAddress { get; set; } = string.Empty;
    public double PickupLat { get; set; }
    public double PickupLng { get; set; }
    public string DropoffAddress { get; set; } = string.Empty;
    public double DropoffLat { get; set; }
    public double DropoffLng { get; set; }

    public double EstimatedDistanceKm { get; set; }
    public int EstimatedDurationMin { get; set; }
    public double? ActualDistanceKm { get; set; }
    public int? ActualDurationMin { get; set; }

    public string CurrencyCode { get; set; } = "USD";
    public decimal EstimatedFare { get; set; }
    public decimal? FinalFare { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal SurgeMultiplier { get; set; } = 1.0m;
    public string? PromoCodeApplied { get; set; }
    public int? HourlyPackageHours { get; set; }

    public PaymentMethod PaymentMethod { get; set; } = PaymentMethod.Card;
    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;
    public string StartOtp { get; set; } = "4829";

    public DateTime? ScheduledPickupUtc { get; set; }
    public DateTime RequestedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? AssignedAtUtc { get; set; }
    public DateTime? ArrivedAtUtc { get; set; }
    public DateTime? StartedAtUtc { get; set; }
    public DateTime? CompletedAtUtc { get; set; }
    public DateTime? CancelledAtUtc { get; set; }
    public string? CancellationReason { get; set; }

    public int? PassengerRatingForDriver { get; set; }
    public string? PassengerFeedback { get; set; }
    public string? Notes { get; set; }

    public ICollection<RideStatusHistory> StatusHistory { get; set; } = new List<RideStatusHistory>();
    public ICollection<PaymentTransaction> Payments { get; set; } = new List<PaymentTransaction>();
}

public class RideStatusHistory : TenantEntity
{
    public Guid RideBookingId { get; set; }
    public RideBooking? RideBooking { get; set; }
    public RideStatus? FromStatus { get; set; }
    public RideStatus ToStatus { get; set; }
    public Guid? ChangedByUserId { get; set; }
    public string? Notes { get; set; }
    public DateTime ChangedAtUtc { get; set; } = DateTime.UtcNow;
}

public class PaymentTransaction : TenantEntity
{
    public Guid RideBookingId { get; set; }
    public RideBooking? RideBooking { get; set; }
    public Guid UserId { get; set; }
    public decimal Amount { get; set; }
    public string CurrencyCode { get; set; } = "USD";
    public PaymentMethod Method { get; set; }
    public PaymentStatus Status { get; set; }
    public string ProviderName { get; set; } = "Simulated";
    public string ExternalTransactionId { get; set; } = string.Empty;
    public DateTime ProcessedAtUtc { get; set; } = DateTime.UtcNow;
}

public class DriverEarningLedger : TenantEntity
{
    public Guid DriverId { get; set; }
    public DriverProfile? Driver { get; set; }
    public Guid? RideBookingId { get; set; }
    public LedgerEntryType EntryType { get; set; }
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
}

public class AuditLog : BaseEntity
{
    public Guid? TenantId { get; set; }
    public Guid? UserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityName { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public string DetailsJson { get; set; } = "{}";
    public string? IpAddress { get; set; }
}
