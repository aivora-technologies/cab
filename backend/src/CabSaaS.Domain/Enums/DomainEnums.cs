namespace CabSaaS.Domain.Enums;

public enum UserRole
{
    PlatformSuperAdmin = 0,
    TenantAdmin = 1,
    Dispatcher = 2,
    FleetOwner = 3,
    Driver = 4,
    Passenger = 5,
    CorporateManager = 6
}

public enum SubscriptionTier
{
    Starter = 1,
    Growth = 2,
    Enterprise = 3
}

public enum SubscriptionStatus
{
    Trialing = 1,
    Active = 2,
    PastDue = 3,
    Cancelled = 4
}

public enum RideCategory
{
    City = 1,
    Airport = 2,
    Outstation = 3,
    HourlyRental = 4,
    Scheduled = 5,
    Corporate = 6,
    Premium = 7,
    Bike = 8,
    AutoRickshaw = 9
}

public enum VehicleType
{
    Hatchback = 1,
    Sedan = 2,
    SUV = 3,
    Luxury = 4,
    Bike = 5,
    AutoRickshaw = 6,
    Van = 7
}

public enum RideStatus
{
    Requested = 1,
    SearchingDriver = 2,
    DriverAssigned = 3,
    DriverArriving = 4,
    DriverArrived = 5,
    InProgress = 6,
    Completed = 7,
    CancelledByPassenger = 8,
    CancelledByDriver = 9,
    CancelledByDispatcher = 10,
    ScheduledPending = 11
}

public enum DriverStatus
{
    Offline = 0,
    OnlineAvailable = 1,
    OnTrip = 2,
    Suspended = 3,
    PendingApproval = 4
}

public enum PaymentMethod
{
    Cash = 1,
    Card = 2,
    Wallet = 3,
    UPI = 4,
    CorporateBilling = 5
}

public enum PaymentStatus
{
    Pending = 1,
    Authorized = 2,
    Captured = 3,
    Failed = 4,
    Refunded = 5
}

public enum PromoDiscountType
{
    Percentage = 1,
    FixedAmount = 2
}

public enum LedgerEntryType
{
    TripCredit = 1,
    PlatformCommission = 2,
    FleetSplit = 3,
    Bonus = 4,
    Payout = 5
}
