using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Application.Features.Rides;
using CabSaaS.Application.Features.SaaS;
using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;
using CabSaaS.Domain.Exceptions;
using CabSaaS.Domain.Services;
using CabSaaS.Infrastructure.Persistence;
using CabSaaS.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.UnitTests;

public class PlatformTests
{
    private sealed class TestCurrentUser(Guid? userId, Guid? tenantId, UserRole? role) : ICurrentUserService
    {
        public Guid? UserId => userId;
        public Guid? TenantId => tenantId;
        public UserRole? Role => role;
        public string? Email => "test@cab.local";
        public bool IsAuthenticated => userId.HasValue;
        public IReadOnlyCollection<string> Permissions => role.HasValue
            ? CabSaaS.Application.Common.Security.Permissions.ForRole(role.Value)
            : [];
    }

    private sealed class NoOpNotifier : IRideNotificationService
    {
        public Task NotifyRideCreatedAsync(Guid tenantId, object rideSummary, CancellationToken ct = default) => Task.CompletedTask;
        public Task NotifyRideUpdatedAsync(Guid tenantId, Guid rideId, Guid passengerId, Guid? driverUserId, object rideSummary, CancellationToken ct = default) => Task.CompletedTask;
        public Task NotifyDriverLocationAsync(Guid tenantId, Guid driverId, Guid? activeRideId, double lat, double lng, double heading, CancellationToken ct = default) => Task.CompletedTask;
    }

    private static AppDbContext CreateInMemoryDb(ITenantContext tenantCtx, ICurrentUserService user)
    {
        var opts = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString("N"))
            .Options;
        return new AppDbContext(opts, tenantCtx, user);
    }

    [Fact]
    public void FareCalculation_AppliesAirportSurchargeSurgeCapAndPromoCorrectly()
    {
        var rule = new PricingRule
        {
            RideCategory = RideCategory.Airport,
            VehicleType = VehicleType.SUV,
            BaseFare = 8.0m,
            BaseDistanceKm = 2.0m,
            PerKmRate = 2.0m,
            PerMinuteRate = 0.25m,
            MinimumFare = 12.0m,
            SurgeCapMultiplier = 2.0m
        };
        var promo = new PromoCode
        {
            Code = "SAVE50",
            DiscountType = PromoDiscountType.Percentage,
            DiscountValue = 50m,
            MaxDiscountAmount = 10m,
            MinFareAmount = 5m,
            IsActive = true
        };

        // 12 km (10 billable km * 2 = 20), 20 min (* 0.25 = 5), base 8, airport 4.5 => subtotal 37.5
        // surge clamped to 2.0 (even if 3.0 requested) => 75.00; promo capped at 10 => 65.00; 5% tax => 3.25; total => 68.25
        var breakdown = FareCalculationService.ComputeFare(rule, 12.0, 20, surgeMultiplier: 3.0m, airportSurcharge: 4.5m, promo: promo);

        Assert.Equal(8.00m, breakdown.BaseFare);
        Assert.Equal(20.00m, breakdown.DistanceFare);
        Assert.Equal(5.00m, breakdown.TimeFare);
        Assert.Equal(37.50m, breakdown.SurgeSurcharge);
        Assert.Equal(10.00m, breakdown.DiscountAmount);
        Assert.Equal(3.25m, breakdown.TaxAmount);
        Assert.Equal(68.25m, breakdown.TotalFare);
    }

    [Fact]
    public async Task MultiTenantQueryFilter_IsolatesTenantsStrictly()
    {
        var tenantCtx = new TenantContext();
        var user = new TestCurrentUser(Guid.NewGuid(), null, UserRole.TenantAdmin);
        await using var db = CreateInMemoryDb(tenantCtx, user);

        var t1 = Guid.NewGuid();
        var t2 = Guid.NewGuid();
        db.Vehicles.AddRange(
            new Vehicle { TenantId = t1, Make = "Toyota", Model = "Camry", PlateNumber = "T1-001", Color = "Blue", Year = 2024 },
            new Vehicle { TenantId = t2, Make = "BMW", Model = "530i", PlateNumber = "T2-001", Color = "Black", Year = 2025 }
        );
        await db.SaveChangesAsync();

        tenantCtx.SetTenant(t1);
        var t1Vehicles = await db.Vehicles.ToListAsync();
        Assert.Single(t1Vehicles);
        Assert.Equal("T1-001", t1Vehicles[0].PlateNumber);

        tenantCtx.SetTenant(t2);
        var t2Vehicles = await db.Vehicles.ToListAsync();
        Assert.Single(t2Vehicles);
        Assert.Equal("T2-001", t2Vehicles[0].PlateNumber);
    }

    [Fact]
    public async Task RideCompletion_RequiresValidStartOtpAndCreditsDriverLedger()
    {
        var tenantCtx = new TenantContext();
        var tid = Guid.NewGuid();
        var passengerId = Guid.NewGuid();
        var driverUserId = Guid.NewGuid();
        var user = new TestCurrentUser(driverUserId, tid, UserRole.Driver);
        await using var db = CreateInMemoryDb(tenantCtx, user);

        var plan = new SubscriptionPlan { Name = "Growth", Tier = SubscriptionTier.Growth, MonthlyPrice = 249m };
        db.SubscriptionPlans.Add(plan);
        db.Tenants.Add(new Tenant { Id = tid, Name = "TestCab", Slug = "testcab", SubscriptionPlanId = plan.Id, DefaultCommissionPercent = 20m });
        db.Users.AddRange(
            new User { Id = passengerId, TenantId = tid, FullName = "Rider", Email = "r@t.cab", PhoneNumber = "111", Role = UserRole.Passenger },
            new User { Id = driverUserId, TenantId = tid, FullName = "Driver", Email = "d@t.cab", PhoneNumber = "222", Role = UserRole.Driver }
        );
        var drv = new DriverProfile { TenantId = tid, UserId = driverUserId, LicenseNumber = "DL-1", Status = DriverStatus.OnTrip };
        db.DriverProfiles.Add(drv);

        var ride = new RideBooking
        {
            TenantId = tid,
            BookingReference = "CAB-100100",
            PassengerId = passengerId,
            DriverId = drv.Id,
            Status = RideStatus.DriverArrived,
            StartOtp = "5678",
            EstimatedFare = 50.00m,
            PickupAddress = "A",
            DropoffAddress = "B"
        };
        db.RideBookings.Add(ride);
        await db.SaveChangesAsync();

        tenantCtx.SetTenant(tid);
        var handler = new UpdateRideStatusHandler(db, user, new SimulatedPaymentGateway(), new NoOpNotifier());

        // Wrong OTP throws
        await Assert.ThrowsAsync<DomainException>(() =>
            handler.Handle(new UpdateRideStatusCommand(ride.Id, RideStatus.InProgress, StartOtp: "0000"), CancellationToken.None));

        // Correct OTP starts trip
        var started = await handler.Handle(new UpdateRideStatusCommand(ride.Id, RideStatus.InProgress, StartOtp: "5678"), CancellationToken.None);
        Assert.Equal("InProgress", started.Status);

        // Complete trip captures payment & credits 80% (after 20% commission) to driver wallet
        var completed = await handler.Handle(new UpdateRideStatusCommand(ride.Id, RideStatus.Completed), CancellationToken.None);
        Assert.Equal("Completed", completed.Status);
        Assert.Equal("Captured", completed.PaymentStatus);

        var updatedDriver = await db.DriverProfiles.FirstAsync(d => d.Id == drv.Id);
        Assert.Equal(40.00m, updatedDriver.WalletBalance);
        Assert.Equal(1, updatedDriver.TotalTrips);
        Assert.Equal(DriverStatus.OnlineAvailable, updatedDriver.Status);
    }

    [Fact]
    public async Task OnboardTenant_CreatesWorkspaceAndSeedsStarterPricing()
    {
        var tenantCtx = new TenantContext();
        var user = new TestCurrentUser(null, null, null);
        await using var db = CreateInMemoryDb(tenantCtx, user);

        var plan = new SubscriptionPlan { Name = "Starter", Tier = SubscriptionTier.Starter, MonthlyPrice = 79m, PlatformCommissionPercent = 12m };
        db.SubscriptionPlans.Add(plan);
        await db.SaveChangesAsync();

        var handler = new OnboardTenantHandler(db, tenantCtx, new PasswordHasherService(), new JwtTokenService(
            new Microsoft.Extensions.Configuration.ConfigurationBuilder().Build()));

        var res = await handler.Handle(new OnboardTenantCommand(
            "Metro Cab Co", "metrocab", "Alice Boss", "alice@metrocab.io", "+15550001", "Pass@123", plan.Id), CancellationToken.None);

        Assert.Equal("metrocab", res.Tenant?.Slug);
        Assert.Equal("TenantAdmin", res.User.Role);
        Assert.NotEmpty(res.AccessToken);
        Assert.True(await db.PricingRules.IgnoreQueryFilters().CountAsync(r => r.TenantId == res.Tenant!.TenantId) >= 5);
    }
}
