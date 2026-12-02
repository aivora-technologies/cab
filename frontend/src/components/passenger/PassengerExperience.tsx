"use client";

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  Navigation,
  Clock,
  Sparkles,
  Star,
  Shield,
  CreditCard,
  Smartphone,
  Monitor,
  CheckCircle2,
  XCircle,
  Car,
  Bike,
  Plane,
  Briefcase,
  CalendarClock,
  Timer,
  Copy,
} from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { LiveRideMap } from "@/components/map/LiveRideMap";
import { Badge, Button, Card, Input, Select, Skeleton } from "@/components/ui/primitives";
import type {
  FareQuoteOption,
  FareQuotesResponse,
  PromoCodeItem,
  RideBooking,
} from "@/types/api";

const PRESET_LOCATIONS = [
  { label: "Union Square, San Francisco", lat: 37.7879, lng: -122.4075 },
  { label: "Ferry Building, Embarcadero", lat: 37.7955, lng: -122.3937 },
  { label: "SFO International Airport (T2)", lat: 37.6165, lng: -122.386 },
  { label: "Mission Dolores Park", lat: 37.7596, lng: -122.4269 },
  { label: "Salesforce Transit Center", lat: 37.7897, lng: -122.3972 },
  { label: "Golden Gate Park", lat: 37.7694, lng: -122.4862 },
];

const CATEGORY_META: Record<string, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  City: { label: "City", icon: Car },
  Airport: { label: "Airport", icon: Plane },
  Outstation: { label: "Outstation", icon: Navigation },
  HourlyRental: { label: "Hourly", icon: Timer },
  Scheduled: { label: "Schedule", icon: CalendarClock },
  Corporate: { label: "Corporate", icon: Briefcase },
  Premium: { label: "Premium", icon: Sparkles },
  Bike: { label: "Bike", icon: Bike },
  AutoRickshaw: { label: "Auto", icon: Car },
};

export function PassengerExperience() {
  const queryClient = useQueryClient();
  const activeTab = useSessionStore((s) => s.activeTab);
  const user = useSessionStore((s) => s.user);
  const tenant = useSessionStore((s) => s.tenant);
  const viewModePreference = useSessionStore((s) => s.viewModePreference);
  const setViewModePreference = useSessionStore((s) => s.setViewModePreference);

  const [category, setCategory] = useState<string>("City");
  const [pickupIdx, setPickupIdx] = useState(0);
  const [dropoffIdx, setDropoffIdx] = useState(2);
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [scheduledAt, setScheduledAt] = useState("");
  const [hourlyHours, setHourlyHours] = useState(2);
  const [selectedOption, setSelectedOption] = useState<FareQuoteOption | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [sheetExpanded, setSheetExpanded] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pickup = PRESET_LOCATIONS[pickupIdx];
  const dropoff = PRESET_LOCATIONS[dropoffIdx];

  const enabledCategories = useMemo(() => {
    const list = tenant?.enabledRideCategories?.length
      ? tenant.enabledRideCategories
      : Object.keys(CATEGORY_META);
    return list.filter((c) => CATEGORY_META[c]);
  }, [tenant]);

  const { data: rides = [], isLoading: ridesLoading } = useQuery({
    queryKey: ["my-rides"],
    queryFn: () => apiFetch<RideBooking[]>("/api/rides/my"),
    refetchInterval: 8000,
  });

  const { data: promos = [] } = useQuery({
    queryKey: ["promos"],
    queryFn: () => apiFetch<PromoCodeItem[]>("/api/operations/promos"),
  });

  const activeRide = useMemo(
    () =>
      rides.find((r) =>
        [
          "Requested",
          "SearchingDriver",
          "DriverAssigned",
          "DriverArriving",
          "DriverArrived",
          "InProgress",
        ].includes(r.status)
      ),
    [rides]
  );

  const quotesQuery = useQuery({
    queryKey: ["fare-quotes", pickupIdx, dropoffIdx, category, promoCode, hourlyHours],
    queryFn: () =>
      apiFetch<FareQuotesResponse>("/api/rides/quotes", {
        method: "POST",
        body: JSON.stringify({
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          dropoffLat: dropoff.lat,
          dropoffLng: dropoff.lng,
          categoryFilter: category === "Scheduled" ? null : category,
          promoCode: promoCode || null,
          hourlyPackageHours: category === "HourlyRental" ? hourlyHours : null,
        }),
      }),
    enabled: !activeRide && activeTab === "home",
  });

  const chosenOption = selectedOption || quotesQuery.data?.options?.[0] || null;

  const bookRideMutation = useMutation({
    mutationFn: () => {
      if (!chosenOption) throw new Error("Select a vehicle option first.");
      return apiFetch<RideBooking>("/api/rides", {
        method: "POST",
        body: JSON.stringify({
          category: category === "Scheduled" ? chosenOption.rideCategory : category,
          vehicleType: chosenOption.vehicleType,
          pickupAddress: pickup.label,
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          dropoffAddress: dropoff.label,
          dropoffLat: dropoff.lat,
          dropoffLng: dropoff.lng,
          paymentMethod,
          promoCode: promoCode || null,
          scheduledPickupUtc:
            category === "Scheduled" && scheduledAt
              ? new Date(scheduledAt).toISOString()
              : null,
          hourlyPackageHours: category === "HourlyRental" ? hourlyHours : null,
        }),
      });
    },
    onSuccess: () => {
      setErrorMsg(null);
      queryClient.invalidateQueries({ queryKey: ["my-rides"] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const cancelRideMutation = useMutation({
    mutationFn: (rideId: string) =>
      apiFetch<RideBooking>(`/api/rides/${rideId}/status`, {
        method: "PUT",
        body: JSON.stringify({
          newStatus: "CancelledByPassenger",
          reason: "Cancelled by passenger in app",
        }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-rides"] }),
  });

  const rateRideMutation = useMutation({
    mutationFn: (rideId: string) =>
      apiFetch<RideBooking>(`/api/rides/${rideId}/rate`, {
        method: "POST",
        body: JSON.stringify({ rating: ratingVal, feedback }),
      }),
    onSuccess: () => {
      setFeedback("");
      queryClient.invalidateQueries({ queryKey: ["my-rides"] });
    },
  });

  // --- TAB: MY RIDES / ACTIVITY ---
  if (activeTab === "rides" || activeTab === "activity") {
    const filtered =
      activeTab === "rides"
        ? rides
        : rides.filter((r) => r.status === "Completed" || r.status.startsWith("Cancelled"));

    return (
      <div className="mx-auto max-w-4xl space-y-4 p-4 pb-20">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              {activeTab === "rides" ? "My Rides" : "Trip Activity & Receipts"}
            </h1>
            <p className="text-xs text-slate-500">
              Real-time bookings, scheduled trips, and digital receipts
            </p>
          </div>
          <Badge tone="blue">{filtered.length} trips</Badge>
        </div>

        {ridesLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="p-8 text-center">
            <Car className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-800">No rides yet</p>
            <p className="text-xs text-slate-500">Book your first ride from the Home map screen.</p>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.map((ride) => (
              <Card key={ride.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{ride.bookingReference}</span>
                    <Badge tone="neutral">{ride.category}</Badge>
                  </div>
                  <Badge
                    tone={
                      ride.status === "Completed"
                        ? "green"
                        : ride.status.startsWith("Cancelled")
                        ? "red"
                        : "blue"
                    }
                  >
                    {ride.status}
                  </Badge>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <span className="line-clamp-1 font-medium text-slate-800">{ride.pickupAddress}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-xs bg-slate-900" />
                    <span className="line-clamp-1 font-medium text-slate-800">{ride.dropoffAddress}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="text-slate-500">
                    {new Date(ride.requestedAtUtc).toLocaleString()}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {formatCurrency(ride.finalFare ?? ride.estimatedFare, ride.currencyCode)}
                  </span>
                </div>

                {ride.status === "Completed" && !ride.passengerRatingForDriver && (
                  <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
                    <Select
                      value={ratingVal}
                      onChange={(e) => setRatingVal(Number(e.target.value))}
                      className="h-9 w-24 text-xs"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} ★
                        </option>
                      ))}
                    </Select>
                    <Input
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Quick driver feedback..."
                      className="h-9 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => rateRideMutation.mutate(ride.id)}
                    >
                      Rate
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- TAB: OFFERS ---
  if (activeTab === "offers") {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-4 pb-20">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Exclusive Offers & Promos</h1>
          <p className="text-xs text-slate-500">Tap any promo code to apply it to your next ride</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {promos.map((p) => (
            <Card key={p.id} className="p-4 flex flex-col justify-between gap-3 border-l-4 border-l-[var(--brand-secondary)]">
              <div>
                <div className="flex items-center justify-between">
                  <Badge tone="blue">{p.code}</Badge>
                  <span className="text-[11px] text-slate-500">
                    Min {formatCurrency(p.minFareAmount, tenant?.currencyCode)}
                  </span>
                </div>
                <h3 className="mt-2 font-bold text-slate-900">{p.title}</h3>
                <p className="text-xs text-slate-600 mt-0.5">{p.description}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setPromoCode(p.code);
                  useSessionStore.getState().setActiveTab("home");
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Apply {p.code}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // --- TAB: PROFILE ---
  if (activeTab === "profile") {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4 pb-20">
        <Card className="p-5 flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-bold text-white"
            style={{ backgroundColor: "var(--brand-secondary)" }}
          >
            {user?.fullName.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900">{user?.fullName}</h2>
            <p className="text-xs text-slate-500">{user?.email} · {user?.phoneNumber}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge tone="green">Verified Rider</Badge>
              <Badge tone="neutral">{tenant?.appDisplayName}</Badge>
            </div>
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Display Mode Preference</h3>
          <p className="text-xs text-slate-500">
            Switch between Mobile App Mode (bottom sheets & nav bar) and full Web Dashboard View.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(["auto", "mobile", "web"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setViewModePreference(m);
                  apiFetch("/api/auth/view-mode", {
                    method: "PUT",
                    body: JSON.stringify({ preferredViewMode: m }),
                  }).catch(() => {});
                }}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold capitalize cursor-pointer ${
                  viewModePreference === m
                    ? "border-[var(--brand-secondary)] bg-[var(--brand-secondary)]/10 text-[var(--brand-secondary)]"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                {m === "mobile" ? (
                  <Smartphone className="h-4 w-4" />
                ) : m === "web" ? (
                  <Monitor className="h-4 w-4" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {m}
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // --- TAB: HOME (MAP-FIRST BOOKING + LIVE TRACKING) ---
  return (
    <div className="relative flex h-full min-h-[calc(100dvh-7.5rem)] w-full flex-col md:flex-row">
      {/* Map Canvas */}
      <div className="relative flex-1 min-h-[300px] md:min-h-[600px]">
        <LiveRideMap
          pickup={
            activeRide
              ? { lat: activeRide.pickupLat, lng: activeRide.pickupLng, label: activeRide.pickupAddress }
              : { lat: pickup.lat, lng: pickup.lng, label: pickup.label }
          }
          dropoff={
            activeRide
              ? { lat: activeRide.dropoffLat, lng: activeRide.dropoffLng, label: activeRide.dropoffAddress }
              : { lat: dropoff.lat, lng: dropoff.lng, label: dropoff.label }
          }
          routePolyline={quotesQuery.data?.routePolyline}
          drivers={
            activeRide?.driver
              ? [
                  {
                    id: activeRide.driver.driverProfileId,
                    name: activeRide.driver.fullName,
                    lat: activeRide.driver.currentLat,
                    lng: activeRide.driver.currentLng,
                    vehicleType: activeRide.vehicleType,
                    status: activeRide.status,
                  },
                ]
              : [
                  { id: "d1", name: "Liam · Camry Hybrid", lat: 37.7795, lng: -122.4142, vehicleType: "Sedan" },
                  { id: "d2", name: "Sofia · Ioniq 5", lat: 37.7682, lng: -122.4295, vehicleType: "SUV" },
                  { id: "d3", name: "Arjun · Zero Moto", lat: 37.786, lng: -122.405, vehicleType: "Bike" },
                ]
          }
        />

        {/* Floating Map Top Pill */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-lg backdrop-blur-md">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{tenant?.appDisplayName || "RideCloud"} · Live GPS</span>
          </div>
          {!activeRide && (
            <button
              onClick={() => setSheetExpanded((v) => !v)}
              className="pointer-events-auto rounded-full bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lg md:hidden cursor-pointer"
            >
              {sheetExpanded ? "View Map" : "Book Ride"}
            </button>
          )}
        </div>
      </div>

      {/* Bottom Sheet (Mobile) / Right Side Booking Panel (Web) */}
      <div
        className={`z-20 w-full md:w-[430px] md:shrink-0 md:border-l md:border-slate-200 bg-white shadow-[0_-12px_36px_rgba(15,23,42,0.12)] md:shadow-none transition-all ${
          sheetExpanded || activeRide
            ? "rounded-t-3xl md:rounded-none max-h-[68dvh] md:max-h-none overflow-y-auto"
            : "h-16 overflow-hidden rounded-t-3xl md:h-auto"
        }`}
      >
        {/* Drag Handle (Mobile) */}
        <div
          onClick={() => setSheetExpanded((v) => !v)}
          className="flex justify-center pt-2.5 pb-1 md:hidden cursor-pointer"
        >
          <div className="h-1.5 w-12 rounded-full bg-slate-300" />
        </div>

        {activeRide ? (
          /* LIVE ACTIVE RIDE TRACKING SHEET */
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Badge tone="blue">{activeRide.status}</Badge>
                <h2 className="mt-1 text-base font-bold text-slate-900">
                  {activeRide.status === "SearchingDriver"
                    ? "Matching nearby driver..."
                    : activeRide.status === "DriverAssigned" || activeRide.status === "DriverArriving"
                    ? "Driver is on the way"
                    : activeRide.status === "DriverArrived"
                    ? "Driver has arrived at pickup!"
                    : "Trip in progress"}
                </h2>
              </div>
              <div className="rounded-2xl bg-slate-900 px-3 py-2 text-center text-white">
                <p className="text-[10px] uppercase tracking-wider text-slate-300">Start OTP</p>
                <p className="text-base font-extrabold tracking-widest">{activeRide.startOtp}</p>
              </div>
            </div>

            {activeRide.driver ? (
              <Card className="p-3.5 flex items-center justify-between gap-3 bg-slate-50/70">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand-secondary)] text-white font-bold">
                    {activeRide.driver.fullName.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {activeRide.driver.fullName}
                    </p>
                    <p className="truncate text-xs text-slate-600">
                      {activeRide.driver.vehicleDisplay || activeRide.vehicleType} ·{" "}
                      <span className="font-semibold text-slate-900">
                        {activeRide.driver.plateNumber || "Assigned"}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    {activeRide.driver.ratingAverage}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {activeRide.driver.totalTrips} trips
                  </p>
                </div>
              </Card>
            ) : (
              <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/60 p-3.5 text-xs text-blue-800 flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-ping" />
                <span>Broadcasting request to nearby {activeRide.vehicleType} partners...</span>
              </div>
            )}

            <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="truncate font-medium text-slate-800">{activeRide.pickupAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <Navigation className="h-3.5 w-3.5 text-slate-900 shrink-0" />
                <span className="truncate font-medium text-slate-800">{activeRide.dropoffAddress}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                <span className="text-slate-500">
                  {activeRide.estimatedDistanceKm} km · {activeRide.estimatedDurationMin} min · {activeRide.paymentMethod}
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {formatCurrency(activeRide.estimatedFare, activeRide.currencyCode)}
                </span>
              </div>
            </div>

            {activeRide.status !== "InProgress" && (
              <Button
                variant="outline"
                className="w-full text-rose-600 border-rose-200 hover:bg-rose-50"
                disabled={cancelRideMutation.isPending}
                onClick={() => cancelRideMutation.mutate(activeRide.id)}
              >
                <XCircle className="h-4 w-4" />
                Cancel Ride
              </Button>
            )}
          </div>
        ) : (
          /* NEW BOOKING WORKFLOW */
          <div className="p-4 space-y-3.5">
            {/* Horizontal Scrollable Ride Category Pills */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {enabledCategories.map((cat) => {
                const meta = CATEGORY_META[cat];
                const Icon = meta.icon;
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setCategory(cat);
                      setSelectedOption(null);
                    }}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-[var(--brand-primary)] text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Pickup & Dropoff Selectors */}
            <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
                <Select
                  value={pickupIdx}
                  onChange={(e) => setPickupIdx(Number(e.target.value))}
                  className="h-9 border-0 bg-transparent px-1 text-xs font-semibold focus:ring-0"
                >
                  {PRESET_LOCATIONS.map((loc, idx) => (
                    <option key={loc.label} value={idx}>
                      Pickup: {loc.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="border-t border-slate-200/80" />
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-xs bg-slate-900" />
                <Select
                  value={dropoffIdx}
                  onChange={(e) => setDropoffIdx(Number(e.target.value))}
                  className="h-9 border-0 bg-transparent px-1 text-xs font-semibold focus:ring-0"
                >
                  {PRESET_LOCATIONS.map((loc, idx) => (
                    <option key={loc.label} value={idx}>
                      Drop: {loc.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Conditional Hourly or Scheduled Controls */}
            {category === "HourlyRental" && (
              <div className="flex items-center justify-between rounded-xl bg-blue-50 px-3 py-2 text-xs">
                <span className="font-semibold text-blue-900">Package Duration</span>
                <Select
                  value={hourlyHours}
                  onChange={(e) => setHourlyHours(Number(e.target.value))}
                  className="h-8 w-28 text-xs"
                >
                  {[2, 4, 6, 8].map((h) => (
                    <option key={h} value={h}>
                      {h} Hours
                    </option>
                  ))}
                </Select>
              </div>
            )}

            {category === "Scheduled" && (
              <div className="flex items-center justify-between rounded-xl bg-violet-50 px-3 py-2 text-xs gap-2">
                <span className="font-semibold text-violet-900 shrink-0">Pickup Time</span>
                <Input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            )}

            {/* Fare Quotes List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {quotesQuery.data
                    ? `${quotesQuery.data.distanceKm} km · ~${quotesQuery.data.durationMin} min`
                    : "Calculating route..."}
                </span>
                {quotesQuery.data?.appliedPromoCode && (
                  <Badge tone="green">Promo: {quotesQuery.data.appliedPromoCode}</Badge>
                )}
              </div>

              {quotesQuery.isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : (
                <div className="max-h-48 space-y-2 overflow-y-auto pr-0.5">
                  {(quotesQuery.data?.options || []).map((opt) => {
                    const isSelected = chosenOption?.pricingRuleId === opt.pricingRuleId;
                    return (
                      <button
                        key={opt.pricingRuleId}
                        onClick={() => setSelectedOption(opt)}
                        className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-[var(--brand-secondary)] bg-[var(--brand-secondary)]/6 ring-2 ring-[var(--brand-secondary)]/20"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {opt.displayName}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500">
                              · {opt.etaMinutes} min · {opt.seatCapacity} seats
                            </span>
                          </div>
                          <p className="truncate text-[11px] text-slate-500">{opt.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-extrabold text-slate-900">
                            {formatCurrency(opt.totalFare, opt.currencyCode)}
                          </p>
                          {opt.discountAmount > 0 && (
                            <p className="text-[10px] font-semibold text-emerald-600">
                              -{formatCurrency(opt.discountAmount, opt.currencyCode)} saved
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Promo + Payment Row */}
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="Promo (e.g. WELCOME50)"
                className="h-9 text-xs"
              />
              <Select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="h-9 text-xs"
              >
                <option value="Card">Card •••• 4242</option>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI / Instant</option>
                <option value="Wallet">Ride Wallet</option>
                <option value="CorporateBilling">Corporate Billing</option>
              </Select>
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {errorMsg}
              </p>
            )}

            {/* Sticky Bottom CTA */}
            <div className="sticky bottom-0 bg-white pt-1">
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={!chosenOption || bookRideMutation.isPending}
                onClick={() => bookRideMutation.mutate()}
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
                {bookRideMutation.isPending
                  ? "Confirming..."
                  : chosenOption
                  ? `Confirm ${chosenOption.displayName} · ${formatCurrency(
                      chosenOption.totalFare,
                      chosenOption.currencyCode
                    )}`
                  : "Select Ride"}
              </Button>
              <p className="mt-1.5 flex items-center justify-center gap-1 text-[10px] text-slate-400">
                <Shield className="h-3 w-3" /> 4-digit OTP trip verification & live SOS protection
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
