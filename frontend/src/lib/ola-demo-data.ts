export interface DemoLocation {
  id: string;
  label: string;
  shortName: string;
  area: string;
  lat: number;
  lng: number;
}

export interface RideTierOption {
  id: string;
  name: string;
  category: "Daily" | "Auto" | "Bike" | "Rentals" | "Outstation" | "Airport";
  subtitle: string;
  etaMin: number;
  seats: number;
  baseFare: number;
  perKm: number;
  badge?: string;
  iconKey: "mini" | "sedan" | "suv" | "auto" | "bike" | "rental" | "outstation";
}

export interface CustomerRideItem {
  id: string;
  bookingRef: string;
  status: "Searching" | "DriverAssigned" | "DriverArrived" | "InProgress" | "Completed" | "Cancelled";
  tierName: string;
  category: string;
  pickup: DemoLocation;
  dropoff: DemoLocation;
  fare: number;
  distanceKm: number;
  durationMin: number;
  paymentMethod: "UPI" | "Ola Money" | "Cash" | "Card";
  otp: string;
  dateLabel: string;
  driver?: {
    name: string;
    phone: string;
    rating: number;
    trips: number;
    vehicle: string;
    plate: string;
    lat: number;
    lng: number;
  };
  ratingGiven?: number;
}

export interface DriverIncomingRequest {
  id: string;
  passengerName: string;
  passengerRating: number;
  tierName: string;
  pickup: DemoLocation;
  dropoff: DemoLocation;
  distanceKm: number;
  pickupEtaMin: number;
  estimatedPayout: number;
  paymentMethod: "UPI" | "Cash" | "Wallet";
  otp: string;
}

export interface DriverLedgerItem {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  type: "credit" | "bonus" | "payout";
  timeLabel: string;
}

export interface VendorDriverItem {
  id: string;
  name: string;
  phone: string;
  license: string;
  status: "Online" | "OnTrip" | "Offline";
  vehicleId: string | null;
  vehicleLabel: string;
  rating: number;
  todayTrips: number;
  todayEarnings: number;
}

export interface VendorVehicleItem {
  id: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  category: "Mini" | "Prime Sedan" | "Prime SUV" | "Auto" | "Bike" | "EV";
  fuelType: "Petrol" | "CNG" | "Electric" | "Diesel";
  status: "Active" | "OnTrip" | "Maintenance";
  assignedDriverName: string | null;
  odometerKm: number;
}

export interface VendorBookingItem {
  id: string;
  ref: string;
  passengerName: string;
  driverName: string;
  vehicleLabel: string;
  route: string;
  fare: number;
  vendorCommission: number;
  status: "OnTrip" | "Completed" | "Scheduled" | "Cancelled";
  timeLabel: string;
}

export const DEMO_LOCATIONS: DemoLocation[] = [
  {
    id: "loc-1",
    label: "Indiranagar 100 Feet Rd, Bengaluru",
    shortName: "Indiranagar",
    area: "100 Feet Road, HAL 2nd Stage",
    lat: 12.9784,
    lng: 77.6408,
  },
  {
    id: "loc-2",
    label: "Koramangala 4th Block, Bengaluru",
    shortName: "Koramangala",
    area: "80 Feet Road, Sony World Signal",
    lat: 12.9352,
    lng: 77.6245,
  },
  {
    id: "loc-3",
    label: "Kempegowda International Airport (BLR)",
    shortName: "BLR Airport (T2)",
    area: "Devanahalli, Terminal 2 Departures",
    lat: 13.1986,
    lng: 77.7066,
  },
  {
    id: "loc-4",
    label: "MG Road Metro Station, Bengaluru",
    shortName: "MG Road",
    area: "Church Street & Brigade Rd",
    lat: 12.9756,
    lng: 77.6066,
  },
  {
    id: "loc-5",
    label: "Whitefield ITPL Tech Park, Bengaluru",
    shortName: "Whitefield ITPL",
    area: "Main Gate, ITPB",
    lat: 12.9855,
    lng: 77.7366,
  },
  {
    id: "loc-6",
    label: "Electronic City Phase 1, Bengaluru",
    shortName: "Electronic City",
    area: "Infosys Gate 2, Hosur Rd",
    lat: 12.8452,
    lng: 77.6602,
  },
];

export const RIDE_TIERS: RideTierOption[] = [
  {
    id: "tier-auto",
    name: "Auto",
    category: "Auto",
    subtitle: "Doorstep auto, no haggling",
    etaMin: 2,
    seats: 3,
    baseFare: 35,
    perKm: 14,
    badge: "Fastest",
    iconKey: "auto",
  },
  {
    id: "tier-mini",
    name: "Mini",
    category: "Daily",
    subtitle: "Comfy AC hatchbacks for daily rides",
    etaMin: 3,
    seats: 4,
    baseFare: 55,
    perKm: 16,
    badge: "Best Value",
    iconKey: "mini",
  },
  {
    id: "tier-sedan",
    name: "Prime Sedan",
    category: "Daily",
    subtitle: "Spacious sedans with top-rated drivers",
    etaMin: 4,
    seats: 4,
    baseFare: 75,
    perKm: 20,
    badge: "Free Wi-Fi",
    iconKey: "sedan",
  },
  {
    id: "tier-suv",
    name: "Prime SUV",
    category: "Daily",
    subtitle: "6-seater SUVs for family & luggage",
    etaMin: 6,
    seats: 6,
    baseFare: 120,
    perKm: 26,
    iconKey: "suv",
  },
  {
    id: "tier-bike",
    name: "Bike Express",
    category: "Bike",
    subtitle: "Beat traffic with quick 2-wheeler rides",
    etaMin: 2,
    seats: 1,
    baseFare: 20,
    perKm: 8,
    badge: "Save 50%",
    iconKey: "bike",
  },
  {
    id: "tier-rental",
    name: "Hourly Rental (4h)",
    category: "Rentals",
    subtitle: "4 hrs · 40 km multi-stop package",
    etaMin: 5,
    seats: 4,
    baseFare: 799,
    perKm: 0,
    badge: "Multi-Stop",
    iconKey: "rental",
  },
  {
    id: "tier-outstation",
    name: "Outstation Sedan",
    category: "Outstation",
    subtitle: "Intercity one-way & round trips",
    etaMin: 10,
    seats: 4,
    baseFare: 1499,
    perKm: 15,
    badge: "24x7 Support",
    iconKey: "outstation",
  },
  {
    id: "tier-airport",
    name: "Airport Express",
    category: "Airport",
    subtitle: "Flat terminal drop with flight tracking",
    etaMin: 4,
    seats: 4,
    baseFare: 649,
    perKm: 12,
    badge: "Zero Surge",
    iconKey: "sedan",
  },
];

export const INITIAL_CUSTOMER_RIDES: CustomerRideItem[] = [
  {
    id: "cr-101",
    bookingRef: "OLA-88412",
    status: "Completed",
    tierName: "Prime Sedan",
    category: "Daily",
    pickup: DEMO_LOCATIONS[0],
    dropoff: DEMO_LOCATIONS[3],
    fare: 215,
    distanceKm: 6.4,
    durationMin: 22,
    paymentMethod: "UPI",
    otp: "4821",
    dateLabel: "Today, 9:40 AM",
    driver: {
      name: "Rajesh Kumar",
      phone: "+91 98450 11234",
      rating: 4.9,
      trips: 1842,
      vehicle: "White Maruti Dzire",
      plate: "KA 03 MN 4821",
      lat: 12.976,
      lng: 77.625,
    },
    ratingGiven: 5,
  },
  {
    id: "cr-102",
    bookingRef: "OLA-87905",
    status: "Completed",
    tierName: "Airport Express",
    category: "Airport",
    pickup: DEMO_LOCATIONS[1],
    dropoff: DEMO_LOCATIONS[2],
    fare: 980,
    distanceKm: 36.2,
    durationMin: 58,
    paymentMethod: "Ola Money",
    otp: "7390",
    dateLabel: "Yesterday, 6:15 PM",
    driver: {
      name: "Suresh Gowda",
      phone: "+91 99001 44512",
      rating: 4.85,
      trips: 2410,
      vehicle: "Silver Toyota Etios",
      plate: "KA 05 AB 9012",
      lat: 13.08,
      lng: 77.66,
    },
  },
  {
    id: "cr-103",
    bookingRef: "OLA-87110",
    status: "Cancelled",
    tierName: "Auto",
    category: "Auto",
    pickup: DEMO_LOCATIONS[3],
    dropoff: DEMO_LOCATIONS[0],
    fare: 110,
    distanceKm: 4.8,
    durationMin: 16,
    paymentMethod: "Cash",
    otp: "1104",
    dateLabel: "2 Dec, 11:20 AM",
  },
];

export const CUSTOMER_PROMOS = [
  {
    code: "RIDE50",
    title: "50% Off on First 3 City Rides",
    desc: "Valid on Mini, Prime Sedan & Auto up to ₹100.",
    tag: "POPULAR",
  },
  {
    code: "AIRPORT150",
    title: "Flat ₹150 Off Airport Drops",
    desc: "Zero surge pricing on Terminal 1 & 2 transfers.",
    tag: "AIRPORT",
  },
  {
    code: "BIKE20",
    title: "₹20 Off Bike Express",
    desc: "Beat peak hour traffic in under 10 minutes.",
    tag: "EXPRESS",
  },
];

export const DRIVER_INCOMING_QUEUE: DriverIncomingRequest[] = [
  {
    id: "req-1",
    passengerName: "Ananya Sharma",
    passengerRating: 4.92,
    tierName: "Prime Sedan",
    pickup: DEMO_LOCATIONS[0],
    dropoff: DEMO_LOCATIONS[4],
    distanceKm: 11.4,
    pickupEtaMin: 3,
    estimatedPayout: 285,
    paymentMethod: "UPI",
    otp: "5692",
  },
  {
    id: "req-2",
    passengerName: "Vikram Patel",
    passengerRating: 4.8,
    tierName: "Prime Sedan",
    pickup: DEMO_LOCATIONS[1],
    dropoff: DEMO_LOCATIONS[2],
    distanceKm: 35.8,
    pickupEtaMin: 5,
    estimatedPayout: 840,
    paymentMethod: "Wallet",
    otp: "3184",
  },
];

export const INITIAL_DRIVER_LEDGER: DriverLedgerItem[] = [
  {
    id: "dl-1",
    title: "Trip #OLA-88412 · Indiranagar → MG Road",
    subtitle: "UPI Settlement · Net after 15% platform fee",
    amount: 183,
    type: "credit",
    timeLabel: "10:04 AM",
  },
  {
    id: "dl-2",
    title: "Morning Peak Streak Bonus (5 Rides)",
    subtitle: "Incentive credited automatically",
    amount: 250,
    type: "bonus",
    timeLabel: "09:30 AM",
  },
  {
    id: "dl-3",
    title: "Trip #OLA-88390 · Koramangala → ITPL",
    subtitle: "Cash collected · Platform fee adjusted",
    amount: 312,
    type: "credit",
    timeLabel: "08:15 AM",
  },
  {
    id: "dl-4",
    title: "Instant Bank Payout (HDFC •••• 4419)",
    subtitle: "IMPS Transfer Completed",
    amount: -1200,
    type: "payout",
    timeLabel: "Yesterday",
  },
];

export const INITIAL_VENDOR_DRIVERS: VendorDriverItem[] = [
  {
    id: "vd-1",
    name: "Rajesh Kumar",
    phone: "+91 98450 11234",
    license: "KA03-2019-004821",
    status: "OnTrip",
    vehicleId: "vv-1",
    vehicleLabel: "Maruti Dzire · KA 03 MN 4821",
    rating: 4.9,
    todayTrips: 9,
    todayEarnings: 2480,
  },
  {
    id: "vd-2",
    name: "Suresh Gowda",
    phone: "+91 99001 44512",
    license: "KA05-2018-009120",
    status: "Online",
    vehicleId: "vv-2",
    vehicleLabel: "Toyota Etios · KA 05 AB 9012",
    rating: 4.85,
    todayTrips: 7,
    todayEarnings: 2150,
  },
  {
    id: "vd-3",
    name: "Manjunath R",
    phone: "+91 97412 88321",
    license: "KA01-2020-003341",
    status: "Online",
    vehicleId: "vv-3",
    vehicleLabel: "Tata Tigor EV · KA 01 EV 2219",
    rating: 4.94,
    todayTrips: 11,
    todayEarnings: 2940,
  },
  {
    id: "vd-4",
    name: "Imran Khan",
    phone: "+91 98862 55019",
    license: "KA04-2021-007712",
    status: "Offline",
    vehicleId: "vv-4",
    vehicleLabel: "Maruti Ertiga · KA 04 XY 7781",
    rating: 4.78,
    todayTrips: 4,
    todayEarnings: 1320,
  },
];

export const INITIAL_VENDOR_VEHICLES: VendorVehicleItem[] = [
  {
    id: "vv-1",
    make: "Maruti",
    model: "Dzire Tour S",
    year: 2024,
    plate: "KA 03 MN 4821",
    category: "Prime Sedan",
    fuelType: "CNG",
    status: "OnTrip",
    assignedDriverName: "Rajesh Kumar",
    odometerKm: 28410,
  },
  {
    id: "vv-2",
    make: "Toyota",
    model: "Etios",
    year: 2023,
    plate: "KA 05 AB 9012",
    category: "Prime Sedan",
    fuelType: "Diesel",
    status: "Active",
    assignedDriverName: "Suresh Gowda",
    odometerKm: 54120,
  },
  {
    id: "vv-3",
    make: "Tata",
    model: "Tigor EV",
    year: 2025,
    plate: "KA 01 EV 2219",
    category: "EV",
    fuelType: "Electric",
    status: "Active",
    assignedDriverName: "Manjunath R",
    odometerKm: 11290,
  },
  {
    id: "vv-4",
    make: "Maruti",
    model: "Ertiga",
    year: 2024,
    plate: "KA 04 XY 7781",
    category: "Prime SUV",
    fuelType: "CNG",
    status: "Active",
    assignedDriverName: "Imran Khan",
    odometerKm: 34900,
  },
];

export const INITIAL_VENDOR_BOOKINGS: VendorBookingItem[] = [
  {
    id: "vb-1",
    ref: "OLA-88490",
    passengerName: "Priya Nair",
    driverName: "Rajesh Kumar",
    vehicleLabel: "KA 03 MN 4821",
    route: "Indiranagar → BLR Airport",
    fare: 940,
    vendorCommission: 235,
    status: "OnTrip",
    timeLabel: "Live Now",
  },
  {
    id: "vb-2",
    ref: "OLA-88412",
    passengerName: "Ananya Sharma",
    driverName: "Manjunath R",
    vehicleLabel: "KA 01 EV 2219",
    route: "MG Road → Whitefield ITPL",
    fare: 420,
    vendorCommission: 105,
    status: "Completed",
    timeLabel: "10:15 AM",
  },
  {
    id: "vb-3",
    ref: "OLA-88388",
    passengerName: "Karthik Rao",
    driverName: "Suresh Gowda",
    vehicleLabel: "KA 05 AB 9012",
    route: "Koramangala → Electronic City",
    fare: 360,
    vendorCommission: 90,
    status: "Completed",
    timeLabel: "09:05 AM",
  },
  {
    id: "vb-4",
    ref: "OLA-88510",
    passengerName: "Meera Iyer",
    driverName: "Imran Khan",
    vehicleLabel: "KA 04 XY 7781",
    route: "Whitefield → BLR Airport (T2)",
    fare: 1280,
    vendorCommission: 320,
    status: "Scheduled",
    timeLabel: "04:30 PM",
  },
];
