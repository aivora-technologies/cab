using System.Text.Json;
using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Application.Common.Mapping;
using CabSaaS.Application.Common.Models;
using CabSaaS.Application.Features.Auth;
using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;
using CabSaaS.Domain.Exceptions;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.Application.Features.SaaS;

public record GetSubscriptionPlansQuery : IRequest<IReadOnlyList<SubscriptionPlanDto>>;

public class GetSubscriptionPlansHandler(IApplicationDbContext db)
    : IRequestHandler<GetSubscriptionPlansQuery, IReadOnlyList<SubscriptionPlanDto>>
{
    public async Task<IReadOnlyList<SubscriptionPlanDto>> Handle(GetSubscriptionPlansQuery req, CancellationToken ct)
    {
        var plans = await db.SubscriptionPlans.Where(p => p.IsActive).OrderBy(p => p.MonthlyPrice).ToListAsync(ct);
        return plans.Select(p => new SubscriptionPlanDto(
            p.Id, p.Name, p.Tier.ToString(), p.Description, p.MonthlyPrice, p.AnnualPrice,
            p.MaxDrivers, p.MaxVehicles, p.MaxCities, p.PlatformCommissionPercent,
            p.WhiteLabelEnabled, p.CustomDomainEnabled, p.CorporatePortalEnabled, p.ApiAccessEnabled,
            DtoMapper.SafeDeserializeList(p.FeaturesJson))).ToList();
    }
}

public record OnboardTenantCommand(
    string CompanyName,
    string Slug,
    string AdminFullName,
    string AdminEmail,
    string AdminPhone,
    string AdminPassword,
    Guid SubscriptionPlanId,
    string CurrencyCode = "USD",
    string CountryCode = "US",
    string CityName = "San Francisco",
    double CityLat = 37.7749,
    double CityLng = -122.4194,
    string BrandPrimaryColor = "#0F172A",
    string BrandSecondaryColor = "#2563EB",
    string BrandAccentColor = "#10B981") : IRequest<AuthResponseDto>;

public class OnboardTenantValidator : AbstractValidator<OnboardTenantCommand>
{
    public OnboardTenantValidator()
    {
        RuleFor(x => x.CompanyName).NotEmpty().MinimumLength(2).MaximumLength(100);
        RuleFor(x => x.Slug).NotEmpty().Matches("^[a-z0-9-]+$").MinimumLength(2).MaximumLength(50);
        RuleFor(x => x.AdminFullName).NotEmpty();
        RuleFor(x => x.AdminEmail).NotEmpty().EmailAddress();
        RuleFor(x => x.AdminPhone).NotEmpty();
        RuleFor(x => x.AdminPassword).NotEmpty().MinimumLength(6);
    }
}

public class OnboardTenantHandler(
    IApplicationDbContext db,
    ITenantContext tenantContext,
    IPasswordHasherService passwordHasher,
    IJwtTokenService jwtService)
    : IRequestHandler<OnboardTenantCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(OnboardTenantCommand req, CancellationToken ct)
    {
        tenantContext.SetTenant(null, null, bypassFilter: true);

        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.Tenants.AnyAsync(t => t.Slug == slug, ct))
        {
            throw new ConflictException($"The workspace slug '{slug}' is already taken.");
        }

        var plan = await db.SubscriptionPlans.FirstOrDefaultAsync(p => p.Id == req.SubscriptionPlanId && p.IsActive, ct)
            ?? throw new NotFoundException("SubscriptionPlan", req.SubscriptionPlanId);

        var tenant = new Tenant
        {
            Name = req.CompanyName.Trim(),
            Slug = slug,
            AppDisplayName = req.CompanyName.Trim(),
            Tagline = $"Ride with {req.CompanyName.Trim()} — Fast, Safe & Reliable",
            ContactEmail = req.AdminEmail.Trim().ToLowerInvariant(),
            ContactPhone = req.AdminPhone.Trim(),
            SupportEmail = req.AdminEmail.Trim().ToLowerInvariant(),
            SupportPhone = req.AdminPhone.Trim(),
            CountryCode = req.CountryCode.ToUpperInvariant(),
            CurrencyCode = req.CurrencyCode.ToUpperInvariant(),
            SubscriptionPlanId = plan.Id,
            SubscriptionPlan = plan,
            SubscriptionStatus = SubscriptionStatus.Active,
            TrialEndsAtUtc = DateTime.UtcNow.AddDays(14),
            SubscriptionRenewedAtUtc = DateTime.UtcNow,
            BrandPrimaryColor = req.BrandPrimaryColor,
            BrandSecondaryColor = req.BrandSecondaryColor,
            BrandAccentColor = req.BrandAccentColor,
            DefaultCommissionPercent = plan.PlatformCommissionPercent,
            AutoDispatchEnabled = true
        };
        db.Tenants.Add(tenant);

        var admin = new User
        {
            TenantId = tenant.Id,
            Tenant = tenant,
            FullName = req.AdminFullName.Trim(),
            Email = req.AdminEmail.Trim().ToLowerInvariant(),
            PhoneNumber = req.AdminPhone.Trim(),
            Role = UserRole.TenantAdmin,
            IsEmailVerified = true,
            IsPhoneVerified = true
        };
        admin.PasswordHash = passwordHasher.HashPassword(admin, req.AdminPassword);
        db.Users.Add(admin);

        // Seed starter operating city & pricing rules for immediate readiness
        var city = new ServiceCity
        {
            TenantId = tenant.Id,
            Name = req.CityName,
            State = "Metro",
            Country = req.CountryCode,
            CenterLat = req.CityLat,
            CenterLng = req.CityLng,
            RadiusKm = 40
        };
        db.ServiceCities.Add(city);

        db.ServiceZones.Add(new ServiceZone
        {
            TenantId = tenant.Id,
            ServiceCityId = city.Id,
            Name = $"{req.CityName} International Airport",
            ZoneType = "Airport",
            CenterLat = req.CityLat - 0.08,
            CenterLng = req.CityLng + 0.06,
            RadiusKm = 6,
            SurgeMultiplier = 1.15m,
            AirportSurcharge = 4.50m
        });

        var defaultRules = new[]
        {
            new PricingRule { TenantId = tenant.Id, RideCategory = RideCategory.City, VehicleType = VehicleType.Hatchback, DisplayName = "Mini / Economy", Description = "Affordable everyday hatchback rides", BaseFare = 3.0m, PerKmRate = 1.2m, PerMinuteRate = 0.2m, MinimumFare = 5.0m, EtaMinutesBaseline = 3, SeatCapacity = 4 },
            new PricingRule { TenantId = tenant.Id, RideCategory = RideCategory.City, VehicleType = VehicleType.Sedan, DisplayName = "Prime Sedan", Description = "Comfortable sedans with extra legroom", BaseFare = 4.5m, PerKmRate = 1.6m, PerMinuteRate = 0.25m, MinimumFare = 7.0m, EtaMinutesBaseline = 4, SeatCapacity = 4 },
            new PricingRule { TenantId = tenant.Id, RideCategory = RideCategory.Premium, VehicleType = VehicleType.Luxury, DisplayName = "Executive Black", Description = "Top-rated drivers & luxury cars", BaseFare = 9.0m, PerKmRate = 2.8m, PerMinuteRate = 0.45m, MinimumFare = 15.0m, EtaMinutesBaseline = 6, SeatCapacity = 4 },
            new PricingRule { TenantId = tenant.Id, RideCategory = RideCategory.Airport, VehicleType = VehicleType.SUV, DisplayName = "Airport SUV", Description = "Spacious SUVs for luggage & transfers", BaseFare = 8.0m, PerKmRate = 2.1m, PerMinuteRate = 0.3m, MinimumFare = 14.0m, EtaMinutesBaseline = 5, SeatCapacity = 6 },
            new PricingRule { TenantId = tenant.Id, RideCategory = RideCategory.HourlyRental, VehicleType = VehicleType.Sedan, DisplayName = "Hourly Package", Description = "2h / 20km dedicated car & driver", BaseFare = 24.0m, HourlyPackageHours = 2, HourlyPackageFare = 24.0m, PerKmRate = 1.5m, PerMinuteRate = 0.2m, MinimumFare = 24.0m, EtaMinutesBaseline = 6, SeatCapacity = 4 },
            new PricingRule { TenantId = tenant.Id, RideCategory = RideCategory.Bike, VehicleType = VehicleType.Bike, DisplayName = "Moto Zip", Description = "Beat traffic on a two-wheeler", BaseFare = 1.5m, PerKmRate = 0.6m, PerMinuteRate = 0.1m, MinimumFare = 2.5m, EtaMinutesBaseline = 2, SeatCapacity = 1 },
            new PricingRule { TenantId = tenant.Id, RideCategory = RideCategory.AutoRickshaw, VehicleType = VehicleType.AutoRickshaw, DisplayName = "Auto Express", Description = "Quick local three-wheeler rides", BaseFare = 2.0m, PerKmRate = 0.85m, PerMinuteRate = 0.12m, MinimumFare = 3.5m, EtaMinutesBaseline = 3, SeatCapacity = 3 }
        };
        db.PricingRules.AddRange(defaultRules);

        db.PromoCodes.Add(new PromoCode
        {
            TenantId = tenant.Id,
            Code = "WELCOME50",
            Title = "50% Off First Ride",
            Description = "Enjoy 50% off up to $10 on your first trip",
            DiscountType = PromoDiscountType.Percentage,
            DiscountValue = 50,
            MaxDiscountAmount = 10,
            MinFareAmount = 4
        });

        db.AuditLogs.Add(new AuditLog
        {
            TenantId = tenant.Id,
            UserId = admin.Id,
            Action = "TENANT_ONBOARDED",
            EntityName = nameof(Tenant),
            EntityId = tenant.Id.ToString(),
            DetailsJson = JsonSerializer.Serialize(new { tenant.Slug, Plan = plan.Name })
        });

        await db.SaveChangesAsync(ct);

        return await LoginHandler.IssueSessionAsync(db, jwtService, admin, tenant, "SaaS Onboarding", "Web", ct);
    }
}

public record PlatformTenantSummaryDto(
    Guid Id, string Name, string Slug, string PlanName, string SubscriptionStatus,
    decimal MonthlyPrice, int DriverCount, int VehicleCount, int RideCount, decimal GrossRevenue, bool IsActive, DateTime CreatedAtUtc);

public record PlatformOverviewDto(
    int TotalTenants, int ActiveTenants, decimal MonthlyRecurringRevenue,
    int TotalRidesAcrossPlatform, int TotalDriversAcrossPlatform,
    IReadOnlyList<PlatformTenantSummaryDto> Tenants);

public record GetPlatformOverviewQuery : IRequest<PlatformOverviewDto>;

public class GetPlatformOverviewHandler(IApplicationDbContext db, ITenantContext tenantContext, ICurrentUserService currentUser)
    : IRequestHandler<GetPlatformOverviewQuery, PlatformOverviewDto>
{
    public async Task<PlatformOverviewDto> Handle(GetPlatformOverviewQuery req, CancellationToken ct)
    {
        if (currentUser.Role != UserRole.PlatformSuperAdmin)
            throw new ForbiddenException("Platform SuperAdmin access required.");

        tenantContext.SetTenant(null, null, bypassFilter: true);

        var tenants = await db.Tenants.Include(t => t.SubscriptionPlan).ToListAsync(ct);
        var driverCounts = await db.DriverProfiles.GroupBy(d => d.TenantId).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(x => x.Key, x => x.Count, ct);
        var vehicleCounts = await db.Vehicles.GroupBy(v => v.TenantId).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(x => x.Key, x => x.Count, ct);
        var rideStats = await db.RideBookings.GroupBy(r => r.TenantId)
            .Select(g => new { g.Key, Count = g.Count(), Rev = g.Where(r => r.Status == RideStatus.Completed).Sum(r => r.FinalFare ?? r.EstimatedFare) })
            .ToDictionaryAsync(x => x.Key, x => x, ct);

        var items = tenants.Select(t =>
        {
            driverCounts.TryGetValue(t.Id, out var dc);
            vehicleCounts.TryGetValue(t.Id, out var vc);
            rideStats.TryGetValue(t.Id, out var rs);
            return new PlatformTenantSummaryDto(
                t.Id, t.Name, t.Slug, t.SubscriptionPlan?.Name ?? "Starter",
                t.SubscriptionStatus.ToString(), t.SubscriptionPlan?.MonthlyPrice ?? 0m,
                dc, vc, rs?.Count ?? 0, rs?.Rev ?? 0m, t.IsActive, t.CreatedAtUtc);
        }).OrderByDescending(x => x.CreatedAtUtc).ToList();

        return new PlatformOverviewDto(
            items.Count,
            items.Count(x => x.IsActive),
            items.Sum(x => x.MonthlyPrice),
            items.Sum(x => x.RideCount),
            items.Sum(x => x.DriverCount),
            items);
    }
}
