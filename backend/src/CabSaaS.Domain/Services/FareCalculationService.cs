using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;

namespace CabSaaS.Domain.Services;

public record FareBreakdown(
    decimal BaseFare,
    decimal DistanceFare,
    decimal TimeFare,
    decimal SurgeSurcharge,
    decimal AirportOrPackageFee,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal TotalFare);

public static class FareCalculationService
{
    public static double CalculateHaversineKm(double lat1, double lng1, double lat2, double lng2)
    {
        const double EarthRadiusKm = 6371.0;
        var dLat = ToRadians(lat2 - lat1);
        var dLng = ToRadians(lng2 - lng1);
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2)
                + Math.Cos(ToRadians(lat1)) * Math.Cos(ToRadians(lat2))
                * Math.Sin(dLng / 2) * Math.Sin(dLng / 2);
        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        // Apply 1.28 urban road-distance multiplier so straight-line approximates realistic driving distance
        return Math.Round(EarthRadiusKm * c * 1.28, 2);
    }

    public static FareBreakdown ComputeFare(
        PricingRule rule,
        double distanceKm,
        int durationMin,
        decimal surgeMultiplier,
        decimal airportSurcharge = 0m,
        int? hourlyPackageHours = null,
        PromoCode? promo = null)
    {
        var effectiveSurge = Math.Clamp(surgeMultiplier, 1.0m, rule.SurgeCapMultiplier);

        decimal subtotal;
        decimal baseFare = rule.BaseFare;
        decimal distanceFare = 0m;
        decimal timeFare = 0m;
        decimal extraFee = airportSurcharge;

        if (rule.RideCategory == RideCategory.HourlyRental)
        {
            var hours = Math.Max(1, hourlyPackageHours ?? rule.HourlyPackageHours ?? 2);
            var pkgRate = rule.HourlyPackageFare ?? (rule.BaseFare + rule.PerMinuteRate * 60m);
            baseFare = pkgRate * (hours / (decimal)(rule.HourlyPackageHours ?? 2));
            subtotal = Math.Max(rule.MinimumFare, baseFare);
        }
        else
        {
            var billableKm = Math.Max(0m, (decimal)distanceKm - rule.BaseDistanceKm);
            distanceFare = Math.Round(billableKm * rule.PerKmRate, 2);
            timeFare = Math.Round(durationMin * rule.PerMinuteRate, 2);
            if (rule.RideCategory == RideCategory.Outstation)
            {
                extraFee += rule.OutstationDailyAllowance;
            }
            subtotal = Math.Max(rule.MinimumFare, baseFare + distanceFare + timeFare + extraFee);
        }

        var surgedTotal = Math.Round(subtotal * effectiveSurge, 2);
        var surgeSurcharge = Math.Max(0m, surgedTotal - subtotal);

        decimal discount = 0m;
        if (promo is not null && promo.IsActive && surgedTotal >= promo.MinFareAmount)
        {
            discount = promo.DiscountType == PromoDiscountType.Percentage
                ? Math.Round(surgedTotal * (promo.DiscountValue / 100m), 2)
                : promo.DiscountValue;
            if (promo.MaxDiscountAmount.HasValue)
            {
                discount = Math.Min(discount, promo.MaxDiscountAmount.Value);
            }
            discount = Math.Min(discount, surgedTotal);
        }

        var discounted = surgedTotal - discount;
        var tax = Math.Round(discounted * 0.05m, 2);
        var total = Math.Round(discounted + tax, 2);

        return new FareBreakdown(
            BaseFare: Math.Round(baseFare, 2),
            DistanceFare: distanceFare,
            TimeFare: timeFare,
            SurgeSurcharge: surgeSurcharge,
            AirportOrPackageFee: Math.Round(extraFee, 2),
            DiscountAmount: discount,
            TaxAmount: tax,
            TotalFare: total);
    }

    private static double ToRadians(double deg) => deg * (Math.PI / 180.0);
}
