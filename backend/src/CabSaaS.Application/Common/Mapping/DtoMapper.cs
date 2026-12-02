using System.Text.Json;
using CabSaaS.Application.Common.Models;
using CabSaaS.Application.Common.Security;
using CabSaaS.Domain.Entities;

namespace CabSaaS.Application.Common.Mapping;

public static class DtoMapper
{
    public static TenantBrandingDto ToBrandingDto(this Tenant t)
    {
        var categories = SafeDeserializeList(t.EnabledRideCategoriesJson);
        return new TenantBrandingDto(
            t.Id,
            t.Name,
            t.Slug,
            t.CustomDomain,
            t.AppDisplayName,
            t.Tagline,
            t.BrandPrimaryColor,
            t.BrandSecondaryColor,
            t.BrandAccentColor,
            t.LogoUrl,
            t.CurrencyCode,
            t.CountryCode,
            t.SupportEmail,
            t.SupportPhone,
            categories,
            t.DefaultCommissionPercent,
            t.AutoDispatchEnabled,
            t.SubscriptionPlan?.Name ?? "Growth",
            t.SubscriptionStatus.ToString());
    }

    public static UserDto ToDto(this User u)
    {
        var customPerms = SafeDeserializeList(u.PermissionsJson);
        var rolePerms = Permissions.ForRole(u.Role);
        var merged = rolePerms.Concat(customPerms).Distinct().ToList();

        return new UserDto(
            u.Id,
            u.TenantId,
            u.FullName,
            u.Email,
            u.PhoneNumber,
            u.Role.ToString(),
            u.PreferredViewMode,
            u.IsEmailVerified,
            u.IsPhoneVerified,
            u.AvatarUrl,
            merged);
    }

    public static RideDto ToDto(this RideBooking r)
    {
        RideDriverInfoDto? driverInfo = null;
        if (r.Driver is not null && r.Driver.User is not null)
        {
            var v = r.Vehicle ?? r.Driver.AssignedVehicle;
            driverInfo = new RideDriverInfoDto(
                r.Driver.Id,
                r.Driver.UserId,
                r.Driver.User.FullName,
                r.Driver.User.PhoneNumber,
                r.Driver.RatingAverage,
                r.Driver.TotalTrips,
                v is not null ? $"{v.Make} {v.Model}" : null,
                v?.PlateNumber,
                v?.Color,
                r.Driver.CurrentLat,
                r.Driver.CurrentLng,
                r.Driver.Heading);
        }

        return new RideDto(
            r.Id,
            r.BookingReference,
            r.PassengerId,
            r.Passenger?.FullName ?? "Rider",
            r.Passenger?.PhoneNumber ?? string.Empty,
            r.Category.ToString(),
            r.VehicleType.ToString(),
            r.Status.ToString(),
            r.PickupAddress,
            r.PickupLat,
            r.PickupLng,
            r.DropoffAddress,
            r.DropoffLat,
            r.DropoffLng,
            r.EstimatedDistanceKm,
            r.EstimatedDurationMin,
            r.CurrencyCode,
            r.EstimatedFare,
            r.FinalFare,
            r.DiscountAmount,
            r.TaxAmount,
            r.SurgeMultiplier,
            r.PromoCodeApplied,
            r.PaymentMethod.ToString(),
            r.PaymentStatus.ToString(),
            r.StartOtp,
            r.ScheduledPickupUtc,
            r.RequestedAtUtc,
            r.AssignedAtUtc,
            r.ArrivedAtUtc,
            r.StartedAtUtc,
            r.CompletedAtUtc,
            r.PassengerRatingForDriver,
            r.PassengerFeedback,
            r.HourlyPackageHours,
            driverInfo);
    }

    public static IReadOnlyList<string> SafeDeserializeList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return [];
        try
        {
            return JsonSerializer.Deserialize<List<string>>(json) ?? [];
        }
        catch
        {
            return [];
        }
    }
}
