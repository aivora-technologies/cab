export type UserRole =
  | "PlatformSuperAdmin"
  | "TenantAdmin"
  | "Dispatcher"
  | "FleetOwner"
  | "Driver"
  | "Passenger"
  | "CorporateManager";

export type ViewModePreference = "auto" | "mobile" | "web";

export interface TenantBranding {
  tenantId: string;
  name: string;
  slug: string;
  customDomain?: string | null;
  appDisplayName: string;
  tagline: string;
  brandPrimaryColor: string;
  brandSecondaryColor: string;
  brandAccentColor: string;
  logoUrl?: string | null;
  currencyCode: string;
  countryCode: string;
  supportEmail: string;
  supportPhone: string;
  enabledRideCategories: string[];
  defaultCommissionPercent: number;
  autoDispatchEnabled: boolean;
  subscriptionTierName: string;
  subscriptionStatus: string;
}

export interface UserProfile {
  id: string;
  tenantId?: string | null;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  preferredViewMode: ViewModePreference;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  avatarUrl?: string | null;
  permissions: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAtUtc: string;
  user: UserProfile;
  tenant?: TenantBranding | null;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  maxDrivers: number;
  maxVehicles: number;
  maxCities: number;
  platformCommissionPercent: number;
  whiteLabelEnabled: boolean;
  customDomainEnabled: boolean;
  corporatePortalEnabled: boolean;
  apiAccessEnabled: boolean;
  features: string[];
}

export interface FareQuoteOption {
  pricingRuleId: string;
  rideCategory: string;
  vehicleType: string;
  displayName: string;
  description: string;
  seatCapacity: number;
  etaMinutes: number;
  distanceKm: number;
  durationMin: number;
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgeMultiplier: number;
  surgeSurcharge: number;
  airportOrPackageFee: number;
  discountAmount: number;
  taxAmount: number;
  totalFare: number;
  currencyCode: string;
}

export interface FareQuotesResponse {
  distanceKm: number;
  durationMin: number;
  routePolyline: [number, number][];
  routeProvider: string;
  currencyCode: string;
  appliedPromoCode?: string | null;
  options: FareQuoteOption[];
}

export interface RideDriverInfo {
  driverProfileId: string;
  userId: string;
  fullName: string;
  phoneNumber: string;
  ratingAverage: number;
  totalTrips: number;
  vehicleDisplay?: string | null;
  plateNumber?: string | null;
  vehicleColor?: string | null;
  currentLat: number;
  currentLng: number;
  heading: number;
}

export interface RideBooking {
  id: string;
  bookingReference: string;
  passengerId: string;
  passengerName: string;
  passengerPhone: string;
  category: string;
  vehicleType: string;
  status: string;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  estimatedDistanceKm: number;
  estimatedDurationMin: number;
  currencyCode: string;
  estimatedFare: number;
  finalFare?: number | null;
  discountAmount: number;
  taxAmount: number;
  surgeMultiplier: number;
  promoCodeApplied?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  startOtp: string;
  scheduledPickupUtc?: string | null;
  requestedAtUtc: string;
  assignedAtUtc?: string | null;
  arrivedAtUtc?: string | null;
  startedAtUtc?: string | null;
  completedAtUtc?: string | null;
  passengerRatingForDriver?: number | null;
  passengerFeedback?: string | null;
  hourlyPackageHours?: number | null;
  driver?: RideDriverInfo | null;
}

export interface DriverSummary {
  driverProfileId: string;
  userId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  licenseNumber: string;
  status: string;
  currentLat: number;
  currentLng: number;
  heading: number;
  ratingAverage: number;
  totalTrips: number;
  walletBalance: number;
  isApproved: boolean;
  vehicleDisplay?: string | null;
  plateNumber?: string | null;
  vehicleType?: string | null;
  fleetOwnerId?: string | null;
}

export interface DriverDashboard {
  profile: DriverSummary;
  activeRide?: RideBooking | null;
  incomingRequests: RideBooking[];
  todayEarnings: number;
  weekEarnings: number;
  recentLedger: {
    id: string;
    rideBookingId?: string | null;
    entryType: string;
    amount: number;
    description: string;
    createdAtUtc: string;
  }[];
}

export interface VehicleItem {
  id: string;
  fleetOwnerId?: string | null;
  vehicleType: string;
  make: string;
  model: string;
  year: number;
  color: string;
  plateNumber: string;
  seats: number;
  isAc: boolean;
  isActive: boolean;
}

export interface LiveDispatchBoard {
  unassignedQueue: RideBooking[];
  activeTrips: RideBooking[];
  scheduledTrips: RideBooking[];
  drivers: DriverSummary[];
}

export interface PricingRule {
  id: string;
  rideCategory: string;
  vehicleType: string;
  displayName: string;
  description: string;
  baseFare: number;
  baseDistanceKm: number;
  perKmRate: number;
  perMinuteRate: number;
  minimumFare: number;
  hourlyPackageHours?: number | null;
  hourlyPackageFare?: number | null;
  outstationDailyAllowance: number;
  cancellationFee: number;
  surgeCapMultiplier: number;
  etaMinutesBaseline: number;
  seatCapacity: number;
  isEnabled: boolean;
}

export interface PromoCodeItem {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: string;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minFareAmount: number;
  validUntilUtc: string;
  usedCount: number;
  usageLimit: number;
  isActive: boolean;
}

export interface TenantAnalytics {
  totalRides: number;
  activeRides: number;
  completedRides: number;
  onlineDrivers: number;
  totalDrivers: number;
  totalVehicles: number;
  grossRevenue: number;
  commissionEarned: number;
  avgRating: number;
  dailyTrend: { dateLabel: string; rides: number; revenue: number }[];
  categoryBreakdown: { category: string; count: number; revenue: number }[];
}

export interface PlatformOverview {
  totalTenants: number;
  activeTenants: number;
  monthlyRecurringRevenue: number;
  totalRidesAcrossPlatform: number;
  totalDriversAcrossPlatform: number;
  tenants: {
    id: string;
    name: string;
    slug: string;
    planName: string;
    subscriptionStatus: string;
    monthlyPrice: number;
    driverCount: number;
    vehicleCount: number;
    rideCount: number;
    grossRevenue: number;
    isActive: boolean;
    createdAtUtc: string;
  }[];
}
