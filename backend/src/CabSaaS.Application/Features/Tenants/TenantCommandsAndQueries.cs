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

namespace CabSaaS.Application.Features.Tenants;

public record GetPublicTenantBrandingQuery(string? Slug, string? Host) : IRequest<TenantBrandingDto>;

public class GetPublicTenantBrandingHandler(IApplicationDbContext db, ITenantContext tenantContext)
    : IRequestHandler<GetPublicTenantBrandingQuery, TenantBrandingDto>
{
    public async Task<TenantBrandingDto> Handle(GetPublicTenantBrandingQuery req, CancellationToken ct)
    {
        tenantContext.SetTenant(null, null, bypassFilter: true);

        Tenant? tenant = null;
        if (!string.IsNullOrWhiteSpace(req.Slug))
        {
            var slug = req.Slug.Trim().ToLowerInvariant();
            tenant = await db.Tenants.Include(t => t.SubscriptionPlan).FirstOrDefaultAsync(t => t.Slug == slug, ct);
        }
        else if (!string.IsNullOrWhiteSpace(req.Host))
        {
            var host = req.Host.Trim().ToLowerInvariant();
            tenant = await db.Tenants.Include(t => t.SubscriptionPlan).FirstOrDefaultAsync(t => t.CustomDomain == host, ct);
        }

        tenant ??= await db.Tenants.Include(t => t.SubscriptionPlan).OrderBy(t => t.CreatedAtUtc).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Tenant", req.Slug ?? "default");

        return tenant.ToBrandingDto();
    }
}

public record UpdateTenantBrandingCommand(
    string AppDisplayName,
    string Tagline,
    string BrandPrimaryColor,
    string BrandSecondaryColor,
    string BrandAccentColor,
    string? LogoUrl,
    string? CustomDomain,
    string SupportEmail,
    string SupportPhone,
    string CurrencyCode,
    decimal DefaultCommissionPercent,
    bool AutoDispatchEnabled,
    IReadOnlyList<string> EnabledRideCategories) : IRequest<TenantBrandingDto>;

public class UpdateTenantBrandingHandler(
    IApplicationDbContext db,
    ITenantContext tenantContext,
    ICurrentUserService currentUser)
    : IRequestHandler<UpdateTenantBrandingCommand, TenantBrandingDto>
{
    public async Task<TenantBrandingDto> Handle(UpdateTenantBrandingCommand req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.TenantBrandingEdit))
            throw new ForbiddenException();

        var tid = currentUser.TenantId ?? tenantContext.TenantId ?? throw new ForbiddenException();
        var tenant = await db.Tenants.Include(t => t.SubscriptionPlan).FirstOrDefaultAsync(t => t.Id == tid, ct)
            ?? throw new NotFoundException("Tenant", tid);

        tenant.AppDisplayName = req.AppDisplayName.Trim();
        tenant.Tagline = req.Tagline.Trim();
        tenant.BrandPrimaryColor = req.BrandPrimaryColor.Trim();
        tenant.BrandSecondaryColor = req.BrandSecondaryColor.Trim();
        tenant.BrandAccentColor = req.BrandAccentColor.Trim();
        tenant.LogoUrl = string.IsNullOrWhiteSpace(req.LogoUrl) ? null : req.LogoUrl.Trim();
        tenant.CustomDomain = string.IsNullOrWhiteSpace(req.CustomDomain) ? null : req.CustomDomain.Trim().ToLowerInvariant();
        tenant.SupportEmail = req.SupportEmail.Trim();
        tenant.SupportPhone = req.SupportPhone.Trim();
        tenant.CurrencyCode = req.CurrencyCode.Trim().ToUpperInvariant();
        tenant.DefaultCommissionPercent = Math.Clamp(req.DefaultCommissionPercent, 0m, 50m);
        tenant.AutoDispatchEnabled = req.AutoDispatchEnabled;
        tenant.EnabledRideCategoriesJson = JsonSerializer.Serialize(req.EnabledRideCategories);

        db.AuditLogs.Add(new AuditLog
        {
            TenantId = tid,
            UserId = currentUser.UserId,
            Action = "TENANT_BRANDING_UPDATED",
            EntityName = nameof(Tenant),
            EntityId = tid.ToString(),
            DetailsJson = JsonSerializer.Serialize(new { tenant.AppDisplayName, tenant.BrandSecondaryColor, req.EnabledRideCategories })
        });

        await db.SaveChangesAsync(ct);
        return tenant.ToBrandingDto();
    }
}

public record TenantDailyMetricDto(string DateLabel, int Rides, decimal Revenue);
public record TenantCategoryShareDto(string Category, int Count, decimal Revenue);
public record TenantAnalyticsDto(
    int TotalRides,
    int ActiveRides,
    int CompletedRides,
    int OnlineDrivers,
    int TotalDrivers,
    int TotalVehicles,
    decimal GrossRevenue,
    decimal CommissionEarned,
    double AvgRating,
    IReadOnlyList<TenantDailyMetricDto> DailyTrend,
    IReadOnlyList<TenantCategoryShareDto> CategoryBreakdown);

public record GetTenantAnalyticsQuery : IRequest<TenantAnalyticsDto>;

public class GetTenantAnalyticsHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<GetTenantAnalyticsQuery, TenantAnalyticsDto>
{
    public async Task<TenantAnalyticsDto> Handle(GetTenantAnalyticsQuery req, CancellationToken ct)
    {
        if (!currentUser.Permissions.Contains(Permissions.TenantReportsView))
            throw new ForbiddenException();

        var tid = currentUser.TenantId ?? throw new ForbiddenException();
        var tenant = await db.Tenants.FirstAsync(t => t.Id == tid, ct);

        var rides = await db.RideBookings.AsNoTracking().ToListAsync(ct);
        var drivers = await db.DriverProfiles.AsNoTracking().ToListAsync(ct);
        var totalVehicles = await db.Vehicles.CountAsync(ct);

        var activeStatuses = new[] { RideStatus.Requested, RideStatus.SearchingDriver, RideStatus.DriverAssigned, RideStatus.DriverArriving, RideStatus.DriverArrived, RideStatus.InProgress };
        var completed = rides.Where(r => r.Status == RideStatus.Completed).ToList();
        var gross = completed.Sum(r => r.FinalFare ?? r.EstimatedFare);
        var commission = Math.Round(gross * (tenant.DefaultCommissionPercent / 100m), 2);

        var today = DateTime.UtcNow.Date;
        var trend = Enumerable.Range(0, 7).Select(offset =>
        {
            var day = today.AddDays(-6 + offset);
            var dayRides = rides.Where(r => r.RequestedAtUtc.Date == day).ToList();
            return new TenantDailyMetricDto(
                day.ToString("MMM dd"),
                dayRides.Count,
                dayRides.Where(r => r.Status == RideStatus.Completed).Sum(r => r.FinalFare ?? r.EstimatedFare));
        }).ToList();

        var breakdown = rides.GroupBy(r => r.Category.ToString())
            .Select(g => new TenantCategoryShareDto(
                g.Key,
                g.Count(),
                g.Where(x => x.Status == RideStatus.Completed).Sum(x => x.FinalFare ?? x.EstimatedFare)))
            .OrderByDescending(x => x.Count)
            .ToList();

        var rated = completed.Where(r => r.PassengerRatingForDriver.HasValue).ToList();
        var avgRating = rated.Count > 0 ? Math.Round(rated.Average(r => r.PassengerRatingForDriver!.Value), 2) : 4.9;

        return new TenantAnalyticsDto(
            rides.Count,
            rides.Count(r => activeStatuses.Contains(r.Status)),
            completed.Count,
            drivers.Count(d => d.Status == DriverStatus.OnlineAvailable || d.Status == DriverStatus.OnTrip),
            drivers.Count,
            totalVehicles,
            gross,
            commission,
            avgRating,
            trend,
            breakdown);
    }
}
