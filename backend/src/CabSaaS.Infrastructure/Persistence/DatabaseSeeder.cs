using System.Text.Json;
using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Domain.Entities;
using CabSaaS.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.Infrastructure.Persistence;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(AppDbContext db, ITenantContext tenantContext, IPasswordHasherService hasher)
    {
        tenantContext.SetTenant(null, null, bypassFilter: true);

        if (await db.SubscriptionPlans.AnyAsync())
            return;

        // 1. Subscription Plans
        var starterPlan = new SubscriptionPlan
        {
            Name = "Starter Fleet",
            Tier = SubscriptionTier.Starter,
            Description = "Launch a local taxi operation in days with mobile PWA rider & driver apps.",
            MonthlyPrice = 79m,
            AnnualPrice = 790m,
            MaxDrivers = 25,
            MaxVehicles = 25,
            MaxCities = 1,
            PlatformCommissionPercent = 12m,
            WhiteLabelEnabled = true,
            CustomDomainEnabled = false,
            CorporatePortalEnabled = false,
            ApiAccessEnabled = false,
            FeaturesJson = JsonSerializer.Serialize(new[]
            {
                "Branded Passenger & Driver PWA",
                "Up to 25 Active Drivers",
                "1 Operating City & Airport Zones",
                "Live Map Dispatch & OTP Ride Start",
                "Cash, Card & UPI Recording"
            })
        };

        var growthPlan = new SubscriptionPlan
        {
            Name = "Growth Mobility",
            Tier = SubscriptionTier.Growth,
            Description = "Multi-city ride-hailing, fleet owner portals, surge zones, and corporate billing.",
            MonthlyPrice = 249m,
            AnnualPrice = 2490m,
            MaxDrivers = 200,
            MaxVehicles = 250,
            MaxCities = 5,
            PlatformCommissionPercent = 8m,
            WhiteLabelEnabled = true,
            CustomDomainEnabled = true,
            CorporatePortalEnabled = true,
            ApiAccessEnabled = true,
            FeaturesJson = JsonSerializer.Serialize(new[]
            {
                "Everything in Starter + Custom Domain",
                "Up to 200 Drivers & 5 Cities",
                "Fleet Owner Commission Splits",
                "Outstation, Hourly Rentals & Scheduled Rides",
                "Promo Engine & Corporate Accounts"
            })
        };

        var enterprisePlan = new SubscriptionPlan
        {
            Name = "Enterprise Cloud",
            Tier = SubscriptionTier.Enterprise,
            Description = "Unlimited vehicles, dedicated SLA, custom payment gateways, and full API access.",
            MonthlyPrice = 699m,
            AnnualPrice = 6990m,
            MaxDrivers = 5000,
            MaxVehicles = 5000,
            MaxCities = 100,
            PlatformCommissionPercent = 4m,
            WhiteLabelEnabled = true,
            CustomDomainEnabled = true,
            CorporatePortalEnabled = true,
            ApiAccessEnabled = true,
            FeaturesJson = JsonSerializer.Serialize(new[]
            {
                "Unlimited Drivers, Vehicles & Cities",
                "Bike & Auto-Rickshaw Verticals",
                "4% Platform Take Rate",
                "Dedicated Dispatch Command & Audit Logs",
                "Priority SLA & Webhook Integrations"
            })
        };

        db.SubscriptionPlans.AddRange(starterPlan, growthPlan, enterprisePlan);

        // 2. Platform SuperAdmin
        var superAdmin = new User
        {
            TenantId = null,
            FullName = "Elena Vance (Platform Owner)",
            Email = "superadmin@ridecloud.io",
            PhoneNumber = "+14155550100",
            Role = UserRole.PlatformSuperAdmin,
            IsEmailVerified = true,
            IsPhoneVerified = true,
            PreferredViewMode = "web"
        };
        superAdmin.PasswordHash = hasher.HashPassword(superAdmin, "Demo@1234");
        db.Users.Add(superAdmin);

        // 3. Tenant 1: Velox Urban Mobility (San Francisco)
        var velox = new Tenant
        {
            Name = "Velox Urban Mobility",
            Slug = "velox",
            CustomDomain = "app.veloxmobility.demo",
            AppDisplayName = "Velox Ride",
            Tagline = "City, Airport, Bike & Outstation rides in seconds.",
            ContactEmail = "ops@velox.cab",
            ContactPhone = "+14155550199",
            SupportEmail = "support@velox.cab",
            SupportPhone = "+14155550198",
            CountryCode = "US",
            CurrencyCode = "USD",
            SubscriptionPlan = growthPlan,
            SubscriptionPlanId = growthPlan.Id,
            SubscriptionStatus = SubscriptionStatus.Active,
            BrandPrimaryColor = "#0F172A",
            BrandSecondaryColor = "#2563EB",
            BrandAccentColor = "#10B981",
            DefaultCommissionPercent = 15m,
            AutoDispatchEnabled = true
        };
        db.Tenants.Add(velox);

        var sfCity = new ServiceCity
        {
            TenantId = velox.Id,
            Name = "San Francisco Bay Area",
            State = "CA",
            Country = "US",
            CenterLat = 37.7749,
            CenterLng = -122.4194,
            RadiusKm = 45
        };
        db.ServiceCities.Add(sfCity);
        db.ServiceZones.AddRange(
            new ServiceZone { TenantId = velox.Id, ServiceCityId = sfCity.Id, Name = "SFO International Airport", ZoneType = "Airport", CenterLat = 37.6213, CenterLng = -122.3790, RadiusKm = 5, SurgeMultiplier = 1.15m, AirportSurcharge = 4.50m },
            new ServiceZone { TenantId = velox.Id, ServiceCityId = sfCity.Id, Name = "SoMa & Financial District", ZoneType = "BusinessDistrict", CenterLat = 37.7897, CenterLng = -122.3972, RadiusKm = 3.5, SurgeMultiplier = 1.10m }
        );

        db.PricingRules.AddRange(
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.City, VehicleType = VehicleType.Hatchback, DisplayName = "Velox Go", Description = "Compact city rides at great value", BaseFare = 3.0m, PerKmRate = 1.25m, PerMinuteRate = 0.22m, MinimumFare = 5.5m, EtaMinutesBaseline = 3, SeatCapacity = 4 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.City, VehicleType = VehicleType.Sedan, DisplayName = "Velox Prime", Description = "Spacious sedans with top-rated partners", BaseFare = 4.5m, PerKmRate = 1.65m, PerMinuteRate = 0.28m, MinimumFare = 7.5m, EtaMinutesBaseline = 4, SeatCapacity = 4 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.Premium, VehicleType = VehicleType.Luxury, DisplayName = "Velox Black", Description = "Executive luxury vehicles & priority pickup", BaseFare = 9.5m, PerKmRate = 2.95m, PerMinuteRate = 0.45m, MinimumFare = 16.0m, EtaMinutesBaseline = 6, SeatCapacity = 4 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.Airport, VehicleType = VehicleType.SUV, DisplayName = "Airport XL SUV", Description = "Up to 6 seats + generous luggage space", BaseFare = 8.0m, PerKmRate = 2.15m, PerMinuteRate = 0.32m, MinimumFare = 15.0m, EtaMinutesBaseline = 5, SeatCapacity = 6 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.HourlyRental, VehicleType = VehicleType.Sedan, DisplayName = "Hourly Flex (2h)", Description = "Dedicated car for meetings & multi-stops", BaseFare = 26.0m, HourlyPackageHours = 2, HourlyPackageFare = 26.0m, PerKmRate = 1.5m, PerMinuteRate = 0.2m, MinimumFare = 26.0m, EtaMinutesBaseline = 5, SeatCapacity = 4 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.Outstation, VehicleType = VehicleType.SUV, DisplayName = "Outstation Cruiser", Description = "Intercity highway trips with driver allowance", BaseFare = 18.0m, PerKmRate = 1.45m, PerMinuteRate = 0.15m, OutstationDailyAllowance = 15.0m, MinimumFare = 45.0m, EtaMinutesBaseline = 8, SeatCapacity = 6 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.Bike, VehicleType = VehicleType.Bike, DisplayName = "Velox Moto", Description = "Beat traffic on a quick two-wheeler", BaseFare = 1.5m, PerKmRate = 0.65m, PerMinuteRate = 0.10m, MinimumFare = 2.75m, EtaMinutesBaseline = 2, SeatCapacity = 1 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.AutoRickshaw, VehicleType = VehicleType.AutoRickshaw, DisplayName = "Velox Auto", Description = "Open-air local three-wheeler hops", BaseFare = 2.0m, PerKmRate = 0.85m, PerMinuteRate = 0.12m, MinimumFare = 3.5m, EtaMinutesBaseline = 3, SeatCapacity = 3 },
            new PricingRule { TenantId = velox.Id, ServiceCityId = sfCity.Id, RideCategory = RideCategory.Corporate, VehicleType = VehicleType.Sedan, DisplayName = "Corporate Direct", Description = "Direct company-billed executive commute", BaseFare = 5.0m, PerKmRate = 1.75m, PerMinuteRate = 0.28m, MinimumFare = 9.0m, EtaMinutesBaseline = 4, SeatCapacity = 4 }
        );

        var veloxAdmin = MakeUser(velox.Id, "Marcus Chen", "admin@velox.cab", "+14155550101", UserRole.TenantAdmin, hasher);
        var veloxDispatch = MakeUser(velox.Id, "Priya Nair", "dispatch@velox.cab", "+14155550102", UserRole.Dispatcher, hasher);
        var veloxFleetUser = MakeUser(velox.Id, "Apex Fleet Group", "fleet@velox.cab", "+14155550103", UserRole.FleetOwner, hasher);
        var veloxRider = MakeUser(velox.Id, "Maya Lin", "rider@velox.cab", "+14155550104", UserRole.Passenger, hasher);
        var veloxDriver1User = MakeUser(velox.Id, "Liam O'Connor", "driver@velox.cab", "+14155550105", UserRole.Driver, hasher);
        var veloxDriver2User = MakeUser(velox.Id, "Sofia Rodriguez", "driver2@velox.cab", "+14155550106", UserRole.Driver, hasher);
        var veloxDriver3User = MakeUser(velox.Id, "Arjun Patel", "driver3@velox.cab", "+14155550107", UserRole.Driver, hasher);
        db.Users.AddRange(veloxAdmin, veloxDispatch, veloxFleetUser, veloxRider, veloxDriver1User, veloxDriver2User, veloxDriver3User);

        var fleetProfile = new FleetOwnerProfile
        {
            TenantId = velox.Id,
            UserId = veloxFleetUser.Id,
            CompanyName = "Apex Bay Fleet LLC",
            TaxId = "US-94-82710",
            FleetCommissionPercent = 18m
        };
        db.FleetOwnerProfiles.Add(fleetProfile);

        var veh1 = new Vehicle { TenantId = velox.Id, FleetOwnerId = fleetProfile.Id, VehicleType = VehicleType.Sedan, Make = "Toyota", Model = "Camry Hybrid", Year = 2024, Color = "Midnight Blue", PlateNumber = "8VLX421", Seats = 4 };
        var veh2 = new Vehicle { TenantId = velox.Id, FleetOwnerId = fleetProfile.Id, VehicleType = VehicleType.SUV, Make = "Hyundai", Model = "Ioniq 5", Year = 2025, Color = "Cyber Gray", PlateNumber = "9EVX108", Seats = 5 };
        var veh3 = new Vehicle { TenantId = velox.Id, FleetOwnerId = null, VehicleType = VehicleType.Bike, Make = "Zero", Model = "FXE Moto", Year = 2024, Color = "Electric Lime", PlateNumber = "2MOTO99", Seats = 1, IsAc = false };
        db.Vehicles.AddRange(veh1, veh2, veh3);

        var drv1 = new DriverProfile { TenantId = velox.Id, UserId = veloxDriver1User.Id, FleetOwnerId = fleetProfile.Id, AssignedVehicleId = veh1.Id, LicenseNumber = "CA-D928174", Status = DriverStatus.OnlineAvailable, CurrentLat = 37.7795, CurrentLng = -122.4142, Heading = 42, RatingAverage = 4.94, TotalTrips = 312, WalletBalance = 486.40m };
        var drv2 = new DriverProfile { TenantId = velox.Id, UserId = veloxDriver2User.Id, FleetOwnerId = fleetProfile.Id, AssignedVehicleId = veh2.Id, LicenseNumber = "CA-D817263", Status = DriverStatus.OnlineAvailable, CurrentLat = 37.7682, CurrentLng = -122.4295, Heading = 135, RatingAverage = 4.97, TotalTrips = 528, WalletBalance = 742.15m };
        var drv3 = new DriverProfile { TenantId = velox.Id, UserId = veloxDriver3User.Id, FleetOwnerId = null, AssignedVehicleId = veh3.Id, LicenseNumber = "CA-M554120", Status = DriverStatus.OnlineAvailable, CurrentLat = 37.7860, CurrentLng = -122.4050, Heading = 270, RatingAverage = 4.88, TotalTrips = 194, WalletBalance = 219.80m };
        db.DriverProfiles.AddRange(drv1, drv2, drv3);

        db.PromoCodes.AddRange(
            new PromoCode { TenantId = velox.Id, Code = "WELCOME50", Title = "50% Off First Ride", Description = "Save up to $10 on any city or bike ride", DiscountType = PromoDiscountType.Percentage, DiscountValue = 50, MaxDiscountAmount = 10, MinFareAmount = 4 },
            new PromoCode { TenantId = velox.Id, Code = "AIRPORT20", Title = "$5 Off Airport Transfers", Description = "Flat $5 discount on SFO Airport rides", DiscountType = PromoDiscountType.FixedAmount, DiscountValue = 5, MinFareAmount = 12 }
        );

        db.CorporateAccounts.Add(new CorporateAccount
        {
            TenantId = velox.Id,
            CompanyName = "Northstar Labs Inc.",
            EmailDomain = "northstarlabs.io",
            MonthlyBudget = 12000m,
            UsedBudget = 3420m,
            BillingEmail = "ap@northstarlabs.io"
        });

        // Historical completed rides + 1 unassigned ride for dispatcher demo
        var pastRide1 = new RideBooking
        {
            TenantId = velox.Id,
            BookingReference = "CAB-701492",
            PassengerId = veloxRider.Id,
            DriverId = drv1.Id,
            VehicleId = veh1.Id,
            ServiceCityId = sfCity.Id,
            Category = RideCategory.City,
            VehicleType = VehicleType.Sedan,
            Status = RideStatus.Completed,
            PickupAddress = "Ferry Building, Embarcadero, San Francisco",
            PickupLat = 37.7955,
            PickupLng = -122.3937,
            DropoffAddress = "Mission Dolores Park, San Francisco",
            DropoffLat = 37.7596,
            DropoffLng = -122.4269,
            EstimatedDistanceKm = 5.8,
            EstimatedDurationMin = 17,
            ActualDistanceKm = 5.9,
            ActualDurationMin = 18,
            CurrencyCode = "USD",
            EstimatedFare = 18.75m,
            FinalFare = 18.75m,
            TaxAmount = 0.89m,
            PaymentMethod = PaymentMethod.Card,
            PaymentStatus = PaymentStatus.Captured,
            StartOtp = "3910",
            RequestedAtUtc = DateTime.UtcNow.AddHours(-5),
            AssignedAtUtc = DateTime.UtcNow.AddHours(-5).AddMinutes(1),
            StartedAtUtc = DateTime.UtcNow.AddHours(-5).AddMinutes(5),
            CompletedAtUtc = DateTime.UtcNow.AddHours(-4).AddMinutes(42),
            PassengerRatingForDriver = 5,
            PassengerFeedback = "Smooth electric ride and spotless cabin."
        };
        var openDispatchRide = new RideBooking
        {
            TenantId = velox.Id,
            BookingReference = "CAB-884120",
            PassengerId = veloxRider.Id,
            ServiceCityId = sfCity.Id,
            Category = RideCategory.Airport,
            VehicleType = VehicleType.SUV,
            Status = RideStatus.SearchingDriver,
            PickupAddress = "Union Square, Post St, San Francisco",
            PickupLat = 37.7879,
            PickupLng = -122.4075,
            DropoffAddress = "San Francisco International Airport (SFO) Terminal 2",
            DropoffLat = 37.6165,
            DropoffLng = -122.3860,
            EstimatedDistanceKm = 21.4,
            EstimatedDurationMin = 29,
            CurrencyCode = "USD",
            EstimatedFare = 58.40m,
            TaxAmount = 2.78m,
            PaymentMethod = PaymentMethod.Card,
            PaymentStatus = PaymentStatus.Authorized,
            StartOtp = "7724",
            RequestedAtUtc = DateTime.UtcNow.AddMinutes(-2)
        };
        db.RideBookings.AddRange(pastRide1, openDispatchRide);

        db.DriverEarningLedgers.AddRange(
            new DriverEarningLedger { TenantId = velox.Id, DriverId = drv1.Id, RideBookingId = pastRide1.Id, EntryType = LedgerEntryType.TripCredit, Amount = 13.07m, Description = "Trip CAB-701492 net payout" },
            new DriverEarningLedger { TenantId = velox.Id, DriverId = drv1.Id, EntryType = LedgerEntryType.Bonus, Amount = 25.00m, Description = "Weekend Peak Streak Bonus" }
        );

        // 4. Tenant 2: Aurum Executive Cabs (New York) — proves true white-label multi-tenancy
        var aurum = new Tenant
        {
            Name = "Aurum Executive Cabs",
            Slug = "aurum",
            AppDisplayName = "Aurum Black",
            Tagline = "Manhattan's premier executive chauffeur & airport fleet.",
            ContactEmail = "concierge@aurum.cab",
            ContactPhone = "+12125550188",
            SupportEmail = "concierge@aurum.cab",
            SupportPhone = "+12125550188",
            CountryCode = "US",
            CurrencyCode = "USD",
            SubscriptionPlan = enterprisePlan,
            SubscriptionPlanId = enterprisePlan.Id,
            SubscriptionStatus = SubscriptionStatus.Active,
            BrandPrimaryColor = "#111827",
            BrandSecondaryColor = "#D97706",
            BrandAccentColor = "#F59E0B",
            EnabledRideCategoriesJson = JsonSerializer.Serialize(new[] { "City", "Airport", "Corporate", "Premium", "HourlyRental", "Scheduled" }),
            DefaultCommissionPercent = 12m,
            AutoDispatchEnabled = true
        };
        db.Tenants.Add(aurum);

        var nycCity = new ServiceCity { TenantId = aurum.Id, Name = "New York Metro", State = "NY", Country = "US", CenterLat = 40.7580, CenterLng = -73.9855, RadiusKm = 50 };
        db.ServiceCities.Add(nycCity);
        db.PricingRules.AddRange(
            new PricingRule { TenantId = aurum.Id, ServiceCityId = nycCity.Id, RideCategory = RideCategory.City, VehicleType = VehicleType.Sedan, DisplayName = "Aurum Sedan", Description = "Executive black sedan", BaseFare = 6.5m, PerKmRate = 2.2m, PerMinuteRate = 0.4m, MinimumFare = 12.0m, EtaMinutesBaseline = 4, SeatCapacity = 4 },
            new PricingRule { TenantId = aurum.Id, ServiceCityId = nycCity.Id, RideCategory = RideCategory.Premium, VehicleType = VehicleType.Luxury, DisplayName = "Aurum Reserve", Description = "S-Class & flagship electric luxury", BaseFare = 14.0m, PerKmRate = 3.5m, PerMinuteRate = 0.6m, MinimumFare = 25.0m, EtaMinutesBaseline = 5, SeatCapacity = 4 },
            new PricingRule { TenantId = aurum.Id, ServiceCityId = nycCity.Id, RideCategory = RideCategory.Airport, VehicleType = VehicleType.SUV, DisplayName = "JFK / LGA Chauffeur", Description = "Flight-tracked luxury SUV transfer", BaseFare = 16.0m, PerKmRate = 2.8m, PerMinuteRate = 0.45m, MinimumFare = 35.0m, EtaMinutesBaseline = 6, SeatCapacity = 6 }
        );

        var aurumAdmin = MakeUser(aurum.Id, "Julian Mercer", "admin@aurum.cab", "+12125550101", UserRole.TenantAdmin, hasher);
        var aurumRider = MakeUser(aurum.Id, "Claire Sterling", "rider@aurum.cab", "+12125550104", UserRole.Passenger, hasher);
        var aurumDriverUser = MakeUser(aurum.Id, "Devon Brooks", "driver@aurum.cab", "+12125550105", UserRole.Driver, hasher);
        db.Users.AddRange(aurumAdmin, aurumRider, aurumDriverUser);

        var aurumVeh = new Vehicle { TenantId = aurum.Id, VehicleType = VehicleType.Luxury, Make = "Mercedes-Benz", Model = "EQS 580", Year = 2025, Color = "Obsidian Black", PlateNumber = "NYC-AUR1", Seats = 4 };
        db.Vehicles.Add(aurumVeh);
        db.DriverProfiles.Add(new DriverProfile { TenantId = aurum.Id, UserId = aurumDriverUser.Id, AssignedVehicleId = aurumVeh.Id, LicenseNumber = "NY-TLC-9921", Status = DriverStatus.OnlineAvailable, CurrentLat = 40.7549, CurrentLng = -73.9840, RatingAverage = 4.99, TotalTrips = 410, WalletBalance = 1240.00m });

        await db.SaveChangesAsync();
    }

    private static User MakeUser(Guid tenantId, string name, string email, string phone, UserRole role, IPasswordHasherService hasher)
    {
        var user = new User
        {
            TenantId = tenantId,
            FullName = name,
            Email = email,
            PhoneNumber = phone,
            Role = role,
            IsEmailVerified = true,
            IsPhoneVerified = true
        };
        user.PasswordHash = hasher.HashPassword(user, "Demo@1234");
        return user;
    }
}
