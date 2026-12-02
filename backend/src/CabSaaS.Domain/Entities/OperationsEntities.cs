using CabSaaS.Domain.Common;
using CabSaaS.Domain.Enums;

namespace CabSaaS.Domain.Entities;

public class ServiceCity : TenantEntity
{
    public string Name { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public double CenterLat { get; set; }
    public double CenterLng { get; set; }
    public double RadiusKm { get; set; } = 35;
    public bool IsActive { get; set; } = true;

    public ICollection<ServiceZone> Zones { get; set; } = new List<ServiceZone>();
}

public class ServiceZone : TenantEntity
{
    public Guid ServiceCityId { get; set; }
    public ServiceCity? ServiceCity { get; set; }
    public string Name { get; set; } = string.Empty;
    public string ZoneType { get; set; } = "City"; // City | Airport | OutstationHub | BusinessDistrict
    public double CenterLat { get; set; }
    public double CenterLng { get; set; }
    public double RadiusKm { get; set; } = 5;
    public decimal SurgeMultiplier { get; set; } = 1.0m;
    public decimal AirportSurcharge { get; set; }
    public bool IsActive { get; set; } = true;
}

public class PricingRule : TenantEntity
{
    public RideCategory RideCategory { get; set; }
    public VehicleType VehicleType { get; set; }
    public Guid? ServiceCityId { get; set; }
    public ServiceCity? ServiceCity { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal BaseFare { get; set; }
    public decimal BaseDistanceKm { get; set; } = 2m;
    public decimal PerKmRate { get; set; }
    public decimal PerMinuteRate { get; set; }
    public decimal MinimumFare { get; set; }
    public int? HourlyPackageHours { get; set; }
    public decimal? HourlyPackageFare { get; set; }
    public decimal OutstationDailyAllowance { get; set; }
    public decimal CancellationFee { get; set; } = 2.5m;
    public decimal SurgeCapMultiplier { get; set; } = 2.5m;
    public int EtaMinutesBaseline { get; set; } = 4;
    public int SeatCapacity { get; set; } = 4;
    public bool IsEnabled { get; set; } = true;
}

public class FleetOwnerProfile : TenantEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string? TaxId { get; set; }
    public string PayoutAccountMasked { get; set; } = "•••• 4242";
    public decimal FleetCommissionPercent { get; set; } = 20m;
    public bool IsVerified { get; set; } = true;

    public ICollection<Vehicle> Vehicles { get; set; } = new List<Vehicle>();
    public ICollection<DriverProfile> Drivers { get; set; } = new List<DriverProfile>();
}

public class Vehicle : TenantEntity
{
    public Guid? FleetOwnerId { get; set; }
    public FleetOwnerProfile? FleetOwner { get; set; }
    public VehicleType VehicleType { get; set; }
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int Year { get; set; }
    public string Color { get; set; } = string.Empty;
    public string PlateNumber { get; set; } = string.Empty;
    public int Seats { get; set; } = 4;
    public bool IsAc { get; set; } = true;
    public bool IsActive { get; set; } = true;
    public DateTime InsuranceExpiryUtc { get; set; } = DateTime.UtcNow.AddYears(1);
}

public class DriverProfile : TenantEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public Guid? FleetOwnerId { get; set; }
    public FleetOwnerProfile? FleetOwner { get; set; }
    public Guid? AssignedVehicleId { get; set; }
    public Vehicle? AssignedVehicle { get; set; }

    public string LicenseNumber { get; set; } = string.Empty;
    public DateTime LicenseExpiryUtc { get; set; } = DateTime.UtcNow.AddYears(2);
    public DriverStatus Status { get; set; } = DriverStatus.Offline;
    public double CurrentLat { get; set; }
    public double CurrentLng { get; set; }
    public double Heading { get; set; }
    public DateTime? LastLocationAtUtc { get; set; }
    public double RatingAverage { get; set; } = 4.9;
    public int TotalTrips { get; set; }
    public decimal WalletBalance { get; set; }
    public bool IsApproved { get; set; } = true;
    public bool AcceptsOutstation { get; set; } = true;
    public bool AcceptsAirport { get; set; } = true;
}
