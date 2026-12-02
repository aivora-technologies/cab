using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Application.Common.Mapping;
using CabSaaS.Application.Common.Models;
using CabSaaS.Application.Common.Security;
using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;
using CabSaaS.Domain.Exceptions;
using CabSaaS.Domain.Services;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.Application.Features.Rides;

public record GetFareQuotesQuery(
    double PickupLat,
    double PickupLng,
    double DropoffLat,
    double DropoffLng,
    RideCategory? CategoryFilter = null,
    string? PromoCode = null,
    int? HourlyPackageHours = null) : IRequest<FareQuotesResponseDto>;

public class GetFareQuotesHandler(
    IApplicationDbContext db,
    ITenantContext tenantContext,
    IRoutingProvider routingProvider)
    : IRequestHandler<GetFareQuotesQuery, FareQuotesResponseDto>
{
    public async Task<FareQuotesResponseDto> Handle(GetFareQuotesQuery req, CancellationToken ct)
    {
        var tid = tenantContext.TenantId ?? throw new DomainException("Workspace tenant is required.");
        var tenant = await db.Tenants.FirstOrDefaultAsync(t => t.Id == tid, ct)
            ?? throw new NotFoundException("Tenant", tid);

        var enabledCategories = DtoMapper.SafeDeserializeList(tenant.EnabledRideCategoriesJson);
        var route = await routingProvider.GetRouteAsync(req.PickupLat, req.PickupLng, req.DropoffLat, req.DropoffLng, ct);

        // Determine zone surge / airport surcharge near pickup
        var zones = await db.ServiceZones.Where(z => z.IsActive).ToListAsync(ct);
        decimal surge = 1.0m;
        decimal airportSurcharge = 0m;
        foreach (var z in zones)
        {
            var dist = FareCalculationService.CalculateHaversineKm(req.PickupLat, req.PickupLng, z.CenterLat, z.CenterLng);
            if (dist <= z.RadiusKm)
            {
                surge = Math.Max(surge, z.SurgeMultiplier);
                airportSurcharge = Math.Max(airportSurcharge, z.AirportSurcharge);
            }
        }

        PromoCode? promo = null;
        if (!string.IsNullOrWhiteSpace(req.PromoCode))
        {
            var codeNorm = req.PromoCode.Trim().ToUpperInvariant();
            promo = await db.PromoCodes.FirstOrDefaultAsync(
                p => p.Code == codeNorm && p.IsActive && p.ValidUntilUtc > DateTime.UtcNow && p.UsedCount < p.UsageLimit, ct);
        }

        var rulesQuery = db.PricingRules.Where(r => r.IsEnabled);
        if (req.CategoryFilter.HasValue)
        {
            rulesQuery = rulesQuery.Where(r => r.RideCategory == req.CategoryFilter.Value);
        }
        var rules = await rulesQuery.OrderBy(r => r.BaseFare).ToListAsync(ct);

        var options = new List<FareQuoteOptionDto>();
        foreach (var rule in rules)
        {
            if (enabledCategories.Count > 0 && !enabledCategories.Contains(rule.RideCategory.ToString(), StringComparer.OrdinalIgnoreCase))
                continue;

            var extraAirport = rule.RideCategory == RideCategory.Airport ? airportSurcharge : 0m;
            var breakdown = FareCalculationService.ComputeFare(
                rule, route.DistanceKm, route.DurationMin, surge, extraAirport, req.HourlyPackageHours, promo);

            options.Add(new FareQuoteOptionDto(
                rule.Id,
                rule.RideCategory.ToString(),
                rule.VehicleType.ToString(),
                rule.DisplayName,
                rule.Description,
                rule.SeatCapacity,
                rule.EtaMinutesBaseline,
                route.DistanceKm,
                route.DurationMin,
                breakdown.BaseFare,
                breakdown.DistanceFare,
                breakdown.TimeFare,
                Math.Clamp(surge, 1.0m, rule.SurgeCapMultiplier),
                breakdown.SurgeSurcharge,
                breakdown.AirportOrPackageFee,
                breakdown.DiscountAmount,
                breakdown.TaxAmount,
                breakdown.TotalFare,
                tenant.CurrencyCode));
        }

        return new FareQuotesResponseDto(
            route.DistanceKm,
            route.DurationMin,
            route.PolylinePoints,
            route.Provider,
            tenant.CurrencyCode,
            promo?.Code,
            options);
    }
}

public record RequestRideCommand(
    RideCategory Category,
    VehicleType VehicleType,
    string PickupAddress,
    double PickupLat,
    double PickupLng,
    string DropoffAddress,
    double DropoffLat,
    double DropoffLng,
    PaymentMethod PaymentMethod = PaymentMethod.Card,
    string? PromoCode = null,
    DateTime? ScheduledPickupUtc = null,
    int? HourlyPackageHours = null,
    string? Notes = null) : IRequest<RideDto>;

public class RequestRideValidator : AbstractValidator<RequestRideCommand>
{
    public RequestRideValidator()
    {
        RuleFor(x => x.PickupAddress).NotEmpty().MaximumLength(300);
        RuleFor(x => x.DropoffAddress).NotEmpty().MaximumLength(300);
    }
}

public class RequestRideHandler(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    ITenantContext tenantContext,
    IRoutingProvider routingProvider,
    IRideNotificationService notifier)
    : IRequestHandler<RequestRideCommand, RideDto>
{
    public async Task<RideDto> Handle(RequestRideCommand req, CancellationToken ct)
    {
        var passengerId = currentUser.UserId ?? throw new ForbiddenException();
        var tid = currentUser.TenantId ?? tenantContext.TenantId ?? throw new ForbiddenException();
        var tenant = await db.Tenants.FirstAsync(t => t.Id == tid, ct);

        var rule = await db.PricingRules
            .FirstOrDefaultAsync(r => r.IsEnabled && r.RideCategory == req.Category && r.VehicleType == req.VehicleType, ct)
            ?? await db.PricingRules.FirstOrDefaultAsync(r => r.IsEnabled, ct)
            ?? throw new DomainException("No active pricing rules configured for this workspace.");

        var route = await routingProvider.GetRouteAsync(req.PickupLat, req.PickupLng, req.DropoffLat, req.DropoffLng, ct);

        PromoCode? promo = null;
        if (!string.IsNullOrWhiteSpace(req.PromoCode))
        {
            var codeNorm = req.PromoCode.Trim().ToUpperInvariant();
            promo = await db.PromoCodes.FirstOrDefaultAsync(
                p => p.Code == codeNorm && p.IsActive && p.ValidUntilUtc > DateTime.UtcNow && p.UsedCount < p.UsageLimit, ct);
            if (promo is not null) promo.UsedCount++;
        }

        var breakdown = FareCalculationService.ComputeFare(rule, route.DistanceKm, route.DurationMin, 1.0m, 0m, req.HourlyPackageHours, promo);

        var isScheduled = req.ScheduledPickupUtc.HasValue && req.ScheduledPickupUtc.Value > DateTime.UtcNow.AddMinutes(20);
        var ride = new RideBooking
        {
            TenantId = tid,
            BookingReference = $"CAB-{Random.Shared.Next(100000, 999999)}",
            PassengerId = passengerId,
            Category = req.Category,
            VehicleType = req.VehicleType,
            Status = isScheduled ? RideStatus.ScheduledPending : RideStatus.SearchingDriver,
            PickupAddress = req.PickupAddress.Trim(),
            PickupLat = req.PickupLat,
            PickupLng = req.PickupLng,
            DropoffAddress = req.DropoffAddress.Trim(),
            DropoffLat = req.DropoffLat,
            DropoffLng = req.DropoffLng,
            EstimatedDistanceKm = route.DistanceKm,
            EstimatedDurationMin = route.DurationMin,
            CurrencyCode = tenant.CurrencyCode,
            EstimatedFare = breakdown.TotalFare,
            DiscountAmount = breakdown.DiscountAmount,
            TaxAmount = breakdown.TaxAmount,
            SurgeMultiplier = 1.0m,
            PromoCodeApplied = promo?.Code,
            HourlyPackageHours = req.HourlyPackageHours,
            PaymentMethod = req.PaymentMethod,
            PaymentStatus = PaymentStatus.Authorized,
            StartOtp = Random.Shared.Next(1000, 9999).ToString(),
            ScheduledPickupUtc = req.ScheduledPickupUtc,
            Notes = req.Notes
        };

        ride.StatusHistory.Add(new RideStatusHistory
        {
            TenantId = tid,
            RideBookingId = ride.Id,
            FromStatus = null,
            ToStatus = ride.Status,
            ChangedByUserId = passengerId,
            Notes = isScheduled ? "Scheduled ride created" : "Ride requested by passenger"
        });

        // Auto-dispatch nearest online driver if enabled and immediate ride
        if (!isScheduled && tenant.AutoDispatchEnabled)
        {
            var candidates = await db.DriverProfiles
                .Include(d => d.User)
                .Include(d => d.AssignedVehicle)
                .Where(d => d.IsApproved && d.Status == DriverStatus.OnlineAvailable)
                .ToListAsync(ct);

            var best = candidates
                .OrderByDescending(d => d.AssignedVehicle?.VehicleType == req.VehicleType)
                .ThenBy(d => FareCalculationService.CalculateHaversineKm(req.PickupLat, req.PickupLng, d.CurrentLat, d.CurrentLng))
                .FirstOrDefault();

            if (best is not null)
            {
                ride.DriverId = best.Id;
                ride.Driver = best;
                ride.VehicleId = best.AssignedVehicleId;
                ride.Vehicle = best.AssignedVehicle;
                ride.Status = RideStatus.DriverAssigned;
                ride.AssignedAtUtc = DateTime.UtcNow;
                best.Status = DriverStatus.OnTrip;

                ride.StatusHistory.Add(new RideStatusHistory
                {
                    TenantId = tid,
                    RideBookingId = ride.Id,
                    FromStatus = RideStatus.SearchingDriver,
                    ToStatus = RideStatus.DriverAssigned,
                    Notes = $"Auto-dispatched to {best.User?.FullName}"
                });
            }
        }

        db.RideBookings.Add(ride);
        await db.SaveChangesAsync(ct);

        var reloaded = await db.RideBookings
            .Include(r => r.Passenger)
            .Include(r => r.Driver).ThenInclude(d => d!.User)
            .Include(r => r.Vehicle)
            .FirstAsync(r => r.Id == ride.Id, ct);

        var dto = reloaded.ToDto();
        await notifier.NotifyRideCreatedAsync(tid, dto, ct);
        return dto;
    }
}

public record GetMyRidesQuery(bool ActiveOnly = false) : IRequest<IReadOnlyList<RideDto>>;

public class GetMyRidesHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<GetMyRidesQuery, IReadOnlyList<RideDto>>
{
    public async Task<IReadOnlyList<RideDto>> Handle(GetMyRidesQuery req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();

        var query = db.RideBookings
            .Include(r => r.Passenger)
            .Include(r => r.Driver).ThenInclude(d => d!.User)
            .Include(r => r.Vehicle)
            .AsNoTracking();

        if (currentUser.Role == UserRole.Driver)
        {
            var driverProfile = await db.DriverProfiles.FirstOrDefaultAsync(d => d.UserId == uid, ct);
            var did = driverProfile?.Id ?? Guid.Empty;
            query = query.Where(r => r.DriverId == did || (r.Status == RideStatus.SearchingDriver && r.DriverId == null));
        }
        else if (currentUser.Role is UserRole.Passenger or UserRole.CorporateManager)
        {
            query = query.Where(r => r.PassengerId == uid);
        }

        if (req.ActiveOnly)
        {
            var active = new[] { RideStatus.Requested, RideStatus.SearchingDriver, RideStatus.DriverAssigned, RideStatus.DriverArriving, RideStatus.DriverArrived, RideStatus.InProgress, RideStatus.ScheduledPending };
            query = query.Where(r => active.Contains(r.Status));
        }

        var list = await query.OrderByDescending(r => r.RequestedAtUtc).Take(50).ToListAsync(ct);
        return list.Select(r => r.ToDto()).ToList();
    }
}

public record GetRideByIdQuery(Guid RideId) : IRequest<RideDto>;

public class GetRideByIdHandler(IApplicationDbContext db) : IRequestHandler<GetRideByIdQuery, RideDto>
{
    public async Task<RideDto> Handle(GetRideByIdQuery req, CancellationToken ct)
    {
        var ride = await db.RideBookings
            .Include(r => r.Passenger)
            .Include(r => r.Driver).ThenInclude(d => d!.User)
            .Include(r => r.Vehicle)
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == req.RideId, ct)
            ?? throw new NotFoundException("RideBooking", req.RideId);
        return ride.ToDto();
    }
}

public record AssignDriverCommand(Guid RideId, Guid? DriverProfileId = null) : IRequest<RideDto>;

public class AssignDriverHandler(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IRideNotificationService notifier)
    : IRequestHandler<AssignDriverCommand, RideDto>
{
    public async Task<RideDto> Handle(AssignDriverCommand req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        var ride = await db.RideBookings
            .Include(r => r.Passenger)
            .FirstOrDefaultAsync(r => r.Id == req.RideId, ct)
            ?? throw new NotFoundException("RideBooking", req.RideId);

        DriverProfile driver;
        if (req.DriverProfileId.HasValue)
        {
            if (!currentUser.Permissions.Contains(Permissions.DispatchAssign))
                throw new ForbiddenException();
            driver = await db.DriverProfiles.Include(d => d.User).Include(d => d.AssignedVehicle)
                .FirstOrDefaultAsync(d => d.Id == req.DriverProfileId.Value, ct)
                ?? throw new NotFoundException("Driver", req.DriverProfileId.Value);
        }
        else
        {
            // Driver self-accepts an open searching ride
            driver = await db.DriverProfiles.Include(d => d.User).Include(d => d.AssignedVehicle)
                .FirstOrDefaultAsync(d => d.UserId == uid, ct)
                ?? throw new ForbiddenException("Driver profile required.");
        }

        var prev = ride.Status;
        ride.DriverId = driver.Id;
        ride.Driver = driver;
        ride.VehicleId = driver.AssignedVehicleId;
        ride.Vehicle = driver.AssignedVehicle;
        ride.Status = RideStatus.DriverAssigned;
        ride.AssignedAtUtc = DateTime.UtcNow;
        driver.Status = DriverStatus.OnTrip;

        db.RideStatusHistories.Add(new RideStatusHistory
        {
            TenantId = ride.TenantId,
            RideBookingId = ride.Id,
            FromStatus = prev,
            ToStatus = RideStatus.DriverAssigned,
            ChangedByUserId = uid,
            Notes = $"Assigned to driver {driver.User?.FullName}"
        });

        await db.SaveChangesAsync(ct);
        var dto = ride.ToDto();
        await notifier.NotifyRideUpdatedAsync(ride.TenantId, ride.Id, ride.PassengerId, driver.UserId, dto, ct);
        return dto;
    }
}

public record UpdateRideStatusCommand(Guid RideId, RideStatus NewStatus, string? StartOtp = null, string? Reason = null) : IRequest<RideDto>;

public class UpdateRideStatusHandler(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IPaymentGateway paymentGateway,
    IRideNotificationService notifier)
    : IRequestHandler<UpdateRideStatusCommand, RideDto>
{
    public async Task<RideDto> Handle(UpdateRideStatusCommand req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        var ride = await db.RideBookings
            .Include(r => r.Passenger)
            .Include(r => r.Driver).ThenInclude(d => d!.User)
            .Include(r => r.Driver).ThenInclude(d => d!.FleetOwner)
            .Include(r => r.Vehicle)
            .FirstOrDefaultAsync(r => r.Id == req.RideId, ct)
            ?? throw new NotFoundException("RideBooking", req.RideId);

        var prev = ride.Status;

        if (req.NewStatus == RideStatus.InProgress)
        {
            if (!string.IsNullOrWhiteSpace(ride.StartOtp) &&
                !string.Equals(req.StartOtp?.Trim(), ride.StartOtp, StringComparison.Ordinal))
            {
                throw new DomainException("Invalid 4-digit ride start OTP.", "INVALID_RIDE_OTP", 400);
            }
            ride.StartedAtUtc = DateTime.UtcNow;
        }
        else if (req.NewStatus == RideStatus.DriverArrived)
        {
            ride.ArrivedAtUtc = DateTime.UtcNow;
        }
        else if (req.NewStatus == RideStatus.Completed)
        {
            ride.CompletedAtUtc = DateTime.UtcNow;
            ride.ActualDistanceKm = ride.EstimatedDistanceKm;
            ride.ActualDurationMin = ride.EstimatedDurationMin;
            ride.FinalFare = ride.EstimatedFare;

            var payResult = await paymentGateway.ChargeAsync(ride.FinalFare.Value, ride.CurrencyCode, ride.PaymentMethod, ride.BookingReference, ct);
            ride.PaymentStatus = payResult.Success ? PaymentStatus.Captured : PaymentStatus.Failed;

            db.PaymentTransactions.Add(new PaymentTransaction
            {
                TenantId = ride.TenantId,
                RideBookingId = ride.Id,
                UserId = ride.PassengerId,
                Amount = ride.FinalFare.Value,
                CurrencyCode = ride.CurrencyCode,
                Method = ride.PaymentMethod,
                Status = ride.PaymentStatus,
                ProviderName = payResult.ProviderName,
                ExternalTransactionId = payResult.ExternalTransactionId
            });

            if (ride.Driver is not null)
            {
                var tenant = await db.Tenants.FirstAsync(t => t.Id == ride.TenantId, ct);
                var gross = ride.FinalFare.Value;
                var platformCut = Math.Round(gross * (tenant.DefaultCommissionPercent / 100m), 2);
                var fleetCut = ride.Driver.FleetOwner is not null
                    ? Math.Round((gross - platformCut) * (ride.Driver.FleetOwner.FleetCommissionPercent / 100m), 2)
                    : 0m;
                var driverNet = gross - platformCut - fleetCut;

                ride.Driver.TotalTrips++;
                ride.Driver.WalletBalance += driverNet;
                ride.Driver.Status = DriverStatus.OnlineAvailable;

                db.DriverEarningLedgers.Add(new DriverEarningLedger
                {
                    TenantId = ride.TenantId,
                    DriverId = ride.Driver.Id,
                    RideBookingId = ride.Id,
                    EntryType = LedgerEntryType.TripCredit,
                    Amount = driverNet,
                    Description = $"Trip {ride.BookingReference} net payout (Gross {gross:0.00}, Commission -{platformCut:0.00})"
                });
            }
        }
        else if (req.NewStatus is RideStatus.CancelledByPassenger or RideStatus.CancelledByDriver or RideStatus.CancelledByDispatcher)
        {
            ride.CancelledAtUtc = DateTime.UtcNow;
            ride.CancellationReason = req.Reason ?? "Cancelled";
            if (ride.Driver is not null)
            {
                ride.Driver.Status = DriverStatus.OnlineAvailable;
            }
        }

        ride.Status = req.NewStatus;
        db.RideStatusHistories.Add(new RideStatusHistory
        {
            TenantId = ride.TenantId,
            RideBookingId = ride.Id,
            FromStatus = prev,
            ToStatus = req.NewStatus,
            ChangedByUserId = uid,
            Notes = req.Reason ?? $"Status moved to {req.NewStatus}"
        });

        await db.SaveChangesAsync(ct);
        var dto = ride.ToDto();
        await notifier.NotifyRideUpdatedAsync(ride.TenantId, ride.Id, ride.PassengerId, ride.Driver?.UserId, dto, ct);
        return dto;
    }
}

public record RateRideCommand(Guid RideId, int Rating, string? Feedback) : IRequest<RideDto>;

public class RateRideHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<RateRideCommand, RideDto>
{
    public async Task<RideDto> Handle(RateRideCommand req, CancellationToken ct)
    {
        var uid = currentUser.UserId ?? throw new ForbiddenException();
        var ride = await db.RideBookings
            .Include(r => r.Passenger)
            .Include(r => r.Driver).ThenInclude(d => d!.User)
            .Include(r => r.Vehicle)
            .FirstOrDefaultAsync(r => r.Id == req.RideId && r.PassengerId == uid, ct)
            ?? throw new NotFoundException("RideBooking", req.RideId);

        ride.PassengerRatingForDriver = Math.Clamp(req.Rating, 1, 5);
        ride.PassengerFeedback = req.Feedback;

        if (ride.Driver is not null)
        {
            var count = Math.Max(1, ride.Driver.TotalTrips);
            ride.Driver.RatingAverage = Math.Round(((ride.Driver.RatingAverage * (count - 1)) + ride.PassengerRatingForDriver.Value) / count, 2);
        }

        await db.SaveChangesAsync(ct);
        return ride.ToDto();
    }
}
