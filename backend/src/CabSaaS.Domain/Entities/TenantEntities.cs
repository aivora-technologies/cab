using CabSaaS.Domain.Common;
using CabSaaS.Domain.Enums;

namespace CabSaaS.Domain.Entities;

public class SubscriptionPlan : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public SubscriptionTier Tier { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal MonthlyPrice { get; set; }
    public decimal AnnualPrice { get; set; }
    public int MaxDrivers { get; set; }
    public int MaxVehicles { get; set; }
    public int MaxCities { get; set; }
    public decimal PlatformCommissionPercent { get; set; }
    public bool WhiteLabelEnabled { get; set; }
    public bool CustomDomainEnabled { get; set; }
    public bool CorporatePortalEnabled { get; set; }
    public bool ApiAccessEnabled { get; set; }
    public string FeaturesJson { get; set; } = "[]";
    public bool IsActive { get; set; } = true;
}

public class Tenant : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? CustomDomain { get; set; }
    public string ContactEmail { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public string CountryCode { get; set; } = "US";
    public string CurrencyCode { get; set; } = "USD";
    public string TimeZoneId { get; set; } = "UTC";
    public bool IsActive { get; set; } = true;

    // SaaS Subscription
    public Guid SubscriptionPlanId { get; set; }
    public SubscriptionPlan? SubscriptionPlan { get; set; }
    public SubscriptionStatus SubscriptionStatus { get; set; } = SubscriptionStatus.Trialing;
    public DateTime? TrialEndsAtUtc { get; set; }
    public DateTime? SubscriptionRenewedAtUtc { get; set; }

    // White-label branding
    public string AppDisplayName { get; set; } = string.Empty;
    public string Tagline { get; set; } = "Ride smarter, anywhere.";
    public string BrandPrimaryColor { get; set; } = "#0F172A";
    public string BrandSecondaryColor { get; set; } = "#2563EB";
    public string BrandAccentColor { get; set; } = "#10B981";
    public string? LogoUrl { get; set; }
    public string SupportEmail { get; set; } = string.Empty;
    public string SupportPhone { get; set; } = string.Empty;

    // Operational toggles
    public string EnabledRideCategoriesJson { get; set; } = "[\"City\",\"Airport\",\"Outstation\",\"HourlyRental\",\"Scheduled\",\"Corporate\",\"Premium\",\"Bike\",\"AutoRickshaw\"]";
    public decimal DefaultCommissionPercent { get; set; } = 15m;
    public bool AutoDispatchEnabled { get; set; } = true;
}
