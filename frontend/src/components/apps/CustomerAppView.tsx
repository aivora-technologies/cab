"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Home,
  Car,
  Wallet,
  Tag,
  User,
  MapPin,
  Navigation,
  Star,
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  Clock,
  Sparkles,
  Plus,
  Copy,
  Briefcase,
  Plane,
  Bike,
  Timer,
  XCircle,
  ChevronRight,
  CreditCard,
  ArrowUpRight,
  LocateFixed,
} from "lucide-react";
import { AppModeShell, type AppShellNavItem } from "@/components/shell/AppModeShell";
import { LiveRideMap } from "@/components/map/LiveRideMap";
import { useLiveGps } from "@/lib/use-live-gps";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import {
  CUSTOMER_PROMOS,
  DEMO_LOCATIONS,
  INITIAL_CUSTOMER_RIDES,
  RIDE_TIERS,
  type CustomerRideItem,
  type RideTierOption,
} from "@/lib/ola-demo-data";

const NAV_ITEMS: AppShellNavItem[] = [
  { id: "home", label: "Book", icon: Home },
  { id: "rides", label: "My Rides", icon: Car },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "offers", label: "Offers", icon: Tag, badge: 3 },
  { id: "account", label: "Account", icon: User },
];

const CATEGORIES = ["Daily", "Auto", "Bike", "Rentals", "Outstation", "Airport"] as const;

function calcDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.max(2.4, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10);
}

export function CustomerAppView() {
  const [activeTab, setActiveTab] = useState("home");
  const [category, setCategory] = useState<string>("Daily");
  const [pickupIdx, setPickupIdx] = useState(0);
  const [dropoffIdx, setDropoffIdx] = useState(2);
  const [useGpsPickup, setUseGpsPickup] = useState(false);
  const [customDropoff, setCustomDropoff] = useState<{ lat: number; lng: number } | null>(null);
  const { status: gpsStatus, position: gpsPos, error: gpsError, connectGps } = useLiveGps();
  const [selectedTierId, setSelectedTierId] = useState("tier-mini");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Ola Money" | "Cash" | "Card">("UPI");
  const [promoCode, setPromoCode] = useState("RIDE50");
  const [sheetExpanded, setSheetExpanded] = useState(true);

  const [walletBalance, setWalletBalance] = useState(1450);
  const [rides, setRides] = useState<CustomerRideItem[]>(INITIAL_CUSTOMER_RIDES);
  const [activeRide, setActiveRide] = useState<CustomerRideItem | null>(null);
  const [walletTx, setWalletTx] = useState([
    { id: "tx-1", label: "Added via UPI (PhonePe)", amount: 500, time: "Today, 8:10 AM" },
    { id: "tx-2", label: "Ride #OLA-87905 Airport Express", amount: -980, time: "Yesterday" },
    { id: "tx-3", label: "Cashback Credited (RIDE50)", amount: 75, time: "2 Dec" },
  ]);

  const pickup = useMemo(() => {
    if (useGpsPickup && gpsPos) {
      return {
        id: "gps-pickup",
        label: `My Live GPS (${gpsPos.lat.toFixed(4)}, ${gpsPos.lng.toFixed(4)})`,
        shortName: "My Live GPS",
        area: gpsPos.accuracy ? `Accuracy ±${gpsPos.accuracy}m` : "Live Device GPS",
        lat: gpsPos.lat,
        lng: gpsPos.lng,
      };
    }
    return DEMO_LOCATIONS[pickupIdx];
  }, [useGpsPickup, gpsPos, pickupIdx]);

  const dropoff = useMemo(() => {
    if (customDropoff) {
      return {
        id: "map-dropoff",
        label: `Pinned Drop (${customDropoff.lat.toFixed(4)}, ${customDropoff.lng.toFixed(4)})`,
        shortName: "Pinned Drop",
        area: "Selected on GPS Map",
        lat: customDropoff.lat,
        lng: customDropoff.lng,
      };
    }
    return DEMO_LOCATIONS[dropoffIdx];
  }, [customDropoff, dropoffIdx]);
  const distanceKm = useMemo(
    () => calcDistanceKm(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng),
    [pickup, dropoff]
  );
  const durationMin = Math.round(distanceKm * 2.6 + 6);

  const filteredTiers = useMemo(() => {
    const list = RIDE_TIERS.filter((t) => t.category === category);
    return list.length ? list : RIDE_TIERS.slice(0, 4);
  }, [category]);

  const computeFare = (tier: RideTierOption) => {
    const raw = Math.round(tier.baseFare + tier.perKm * distanceKm);
    const discount = promoCode.trim().toUpperCase() === "RIDE50" ? Math.min(100, Math.round(raw * 0.25)) : promoCode.trim().toUpperCase() === "AIRPORT150" ? 150 : 0;
    return { raw, final: Math.max(25, raw - discount), discount };
  };

  const selectedTier =
    filteredTiers.find((t) => t.id === selectedTierId) || filteredTiers[0];

  // Auto-advance Searching -> DriverAssigned for smooth Ola-like demo
  useEffect(() => {
    if (!activeRide || activeRide.status !== "Searching") return;
    const timer = setTimeout(() => {
      setActiveRide((prev) =>
        prev && prev.status === "Searching"
          ? {
              ...prev,
              status: "DriverAssigned",
              driver: {
                name: "Rajesh Kumar",
                phone: "+91 98450 11234",
                rating: 4.92,
                trips: 1842,
                vehicle: `White ${prev.tierName === "Auto" ? "Bajaj RE Auto" : "Maruti Dzire"}`,
                plate: "KA 03 MN 4821",
                lat: prev.pickup.lat + 0.006,
                lng: prev.pickup.lng - 0.005,
              },
            }
          : prev
      );
    }, 1600);
    return () => clearTimeout(timer);
  }, [activeRide]);

  const handleBookRide = () => {
    if (!selectedTier) return;
    const { final } = computeFare(selectedTier);
    const newRide: CustomerRideItem = {
      id: `cr-${Date.now()}`,
      bookingRef: `OLA-${Math.floor(10000 + Math.random() * 89999)}`,
      status: "Searching",
      tierName: selectedTier.name,
      category: selectedTier.category,
      pickup,
      dropoff,
      fare: final,
      distanceKm,
      durationMin,
      paymentMethod,
      otp: `${Math.floor(1000 + Math.random() * 8999)}`,
      dateLabel: "Just now",
    };
    setActiveRide(newRide);
  };

  const handleCompleteActiveRide = () => {
    if (!activeRide) return;
    const completed: CustomerRideItem = { ...activeRide, status: "Completed" };
    setRides((prev) => [completed, ...prev]);
    if (activeRide.paymentMethod === "Ola Money") {
      setWalletBalance((b) => Math.max(0, b - activeRide.fare));
      setWalletTx((prev) => [
        { id: `tx-${Date.now()}`, label: `Ride ${activeRide.bookingRef}`, amount: -activeRide.fare, time: "Just now" },
        ...prev,
      ]);
    }
    setActiveRide(null);
  };

  const handleCancelActiveRide = () => {
    if (!activeRide) return;
    setRides((prev) => [{ ...activeRide, status: "Cancelled" }, ...prev]);
    setActiveRide(null);
  };

  return (
    <AppModeShell
      appType="customer"
      appTitle="Ola OS Rider"
      appSubtitle="Customer App"
      accentColor="#a3e635"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerRight={
        <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-lime-100 px-2.5 py-1 text-[11px] font-bold text-slate-900">
          <Wallet className="h-3 w-3" /> ₹{walletBalance}
        </span>
      }
    >
      {(mode) => {
        // --- MY RIDES TAB ---
        if (activeTab === "rides") {
          return (
            <div className="mx-auto max-w-4xl space-y-4 p-4 pb-20">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900">Your Rides</h1>
                  <p className="text-xs text-slate-500">Past trips, digital invoices & quick rebooking</p>
                </div>
                <Badge tone="blue">{rides.length} trips</Badge>
              </div>

              <div className={mode === "web" ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
                {rides.map((r) => (
                  <Card key={r.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-900">{r.bookingRef}</span>
                        <Badge tone="neutral">{r.tierName}</Badge>
                      </div>
                      <Badge
                        tone={
                          r.status === "Completed"
                            ? "green"
                            : r.status === "Cancelled"
                            ? "red"
                            : "blue"
                        }
                      >
                        {r.status}
                      </Badge>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                        <span className="truncate font-semibold text-slate-800">{r.pickup.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-xs bg-slate-900 shrink-0" />
                        <span className="truncate font-semibold text-slate-800">{r.dropoff.label}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                      <span className="text-slate-500">
                        {r.dateLabel} · {r.paymentMethod}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">₹{r.fare}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {r.driver && (
                        <span className="text-[11px] text-slate-500">
                          Driver: <b>{r.driver.name}</b> (★ {r.driver.rating})
                        </span>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const pIdx = DEMO_LOCATIONS.findIndex((l) => l.id === r.pickup.id);
                          const dIdx = DEMO_LOCATIONS.findIndex((l) => l.id === r.dropoff.id);
                          if (pIdx >= 0) setPickupIdx(pIdx);
                          if (dIdx >= 0) setDropoffIdx(dIdx);
                          setActiveTab("home");
                        }}
                      >
                        Rebook
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        }

        // --- WALLET TAB ---
        if (activeTab === "wallet") {
          return (
            <div className="mx-auto max-w-3xl space-y-4 p-4 pb-20">
              <Card className="overflow-hidden border-0 bg-slate-950 p-5 text-white shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Ola OS Money Balance
                    </p>
                    <p className="mt-1 text-3xl font-black text-lime-400">₹{walletBalance}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-400">
                    <Wallet className="h-6 w-6" />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {[200, 500, 1000].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => {
                        setWalletBalance((b) => b + amt);
                        setWalletTx((prev) => [
                          { id: `tx-${Date.now()}`, label: "Instant UPI Top-up", amount: amt, time: "Just now" },
                          ...prev,
                        ]);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-lime-400 hover:text-slate-950 transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add ₹{amt}
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="p-4 space-y-3">
                <h2 className="text-sm font-extrabold text-slate-900">Recent Transactions</h2>
                <div className="divide-y divide-slate-100">
                  {walletTx.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{tx.label}</p>
                        <p className="text-[11px] text-slate-400">{tx.time}</p>
                      </div>
                      <span
                        className={`font-extrabold ${
                          tx.amount >= 0 ? "text-emerald-600" : "text-slate-900"
                        }`}
                      >
                        {tx.amount >= 0 ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          );
        }

        // --- OFFERS TAB ---
        if (activeTab === "offers") {
          return (
            <div className="mx-auto max-w-3xl space-y-4 p-4 pb-20">
              <Card className="border-0 bg-gradient-to-r from-slate-950 to-slate-800 p-5 text-white">
                <Badge tone="green">RIDE PASS</Badge>
                <h2 className="mt-2 text-lg font-extrabold">Zero Surge Pass · ₹99/month</h2>
                <p className="mt-1 text-xs text-slate-300">
                  Lock flat fares during peak office hours & rain across Mini & Prime Sedan.
                </p>
              </Card>

              <div className={mode === "web" ? "grid gap-3 sm:grid-cols-2" : "space-y-3"}>
                {CUSTOMER_PROMOS.map((p) => (
                  <Card key={p.code} className="p-4 space-y-3 border-l-4 border-l-lime-500">
                    <div className="flex items-center justify-between">
                      <Badge tone="blue">{p.code}</Badge>
                      <span className="text-[10px] font-bold text-slate-400">{p.tag}</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-600">{p.desc}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setPromoCode(p.code);
                        setActiveTab("home");
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" /> Apply & Book
                    </Button>
                  </Card>
                ))}
              </div>
            </div>
          );
        }

        // --- ACCOUNT TAB ---
        if (activeTab === "account") {
          return (
            <div className="mx-auto max-w-2xl space-y-4 p-4 pb-20">
              <Card className="p-5 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-400 text-xl font-black text-slate-950">
                  A
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-extrabold text-slate-900">Aarav Mehta</h2>
                  <p className="text-xs text-slate-500">+91 98450 77890 · aarav@olaos.in</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Badge tone="green">★ 4.94 Rider</Badge>
                    <Badge tone="blue">Ola OS Select</Badge>
                  </div>
                </div>
              </Card>

              <Card className="p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Saved Places
                </h3>
                {[
                  { icon: Home, label: "Home", addr: "Indiranagar 100 Feet Rd" },
                  { icon: Briefcase, label: "Work", addr: "Whitefield ITPL Tech Park" },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={s.label}
                      className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-slate-700" />
                        <div>
                          <p className="font-bold text-slate-900">{s.label}</p>
                          <p className="text-slate-500">{s.addr}</p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                  );
                })}
              </Card>

              <Card className="p-4 flex items-center justify-between border-rose-200 bg-rose-50/60">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-5 w-5 text-rose-600" />
                  <div>
                    <p className="text-xs font-bold text-rose-900">24x7 Safety & SOS Contacts</p>
                    <p className="text-[11px] text-rose-700">Live trip sharing enabled for 2 contacts</p>
                  </div>
                </div>
                <Badge tone="red">Active</Badge>
              </Card>
            </div>
          );
        }

        // --- HOME TAB: MAP + OLA BOOKING SHEET / SIDE PANEL ---
        return (
          <div
            className={`relative flex h-full w-full ${
              mode === "web" ? "flex-col lg:flex-row min-h-[calc(100dvh-5rem)]" : "flex-col"
            }`}
          >
            {/* Live Map Area */}
            <div
              className={`relative flex-1 ${
                mode === "web" ? "min-h-[340px] lg:min-h-[620px]" : "min-h-[240px]"
              }`}
            >
              <LiveRideMap
                center={[pickup.lat, pickup.lng]}
                pickup={{ lat: pickup.lat, lng: pickup.lng, label: pickup.shortName }}
                dropoff={{ lat: dropoff.lat, lng: dropoff.lng, label: dropoff.shortName }}
                userGps={gpsPos}
                onMapClick={(lat, lng) => {
                  if (!activeRide) setCustomDropoff({ lat, lng });
                }}
                drivers={
                  activeRide?.driver
                    ? [
                        {
                          id: "assigned-drv",
                          name: activeRide.driver.name,
                          lat: activeRide.driver.lat,
                          lng: activeRide.driver.lng,
                          vehicleType: activeRide.tierName,
                          status: activeRide.status,
                        },
                      ]
                    : [
                        { id: "c1", name: "Mini · 2 min", lat: pickup.lat + 0.005, lng: pickup.lng + 0.004, vehicleType: "Mini" },
                        { id: "c2", name: "Auto · 1 min", lat: pickup.lat - 0.004, lng: pickup.lng + 0.007, vehicleType: "Auto" },
                        { id: "c3", name: "Sedan · 3 min", lat: pickup.lat + 0.008, lng: pickup.lng - 0.006, vehicleType: "Sedan" },
                      ]
                }
              />

              {/* Floating Top Map Pill + Live GPS Connect */}
              <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-900 shadow-md">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{distanceKm} km · ~{durationMin} min</span>
                  </div>
                  <button
                    onClick={() => {
                      setUseGpsPickup(true);
                      connectGps();
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold shadow-md cursor-pointer transition ${
                      gpsStatus === "connected"
                        ? "bg-blue-600 text-white"
                        : "bg-white/95 text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    {gpsStatus === "locating"
                      ? "Locating..."
                      : gpsStatus === "connected"
                      ? "GPS Live"
                      : "Use My GPS"}
                  </button>
                </div>
                {mode === "mobile" && !activeRide && (
                  <button
                    onClick={() => setSheetExpanded((v) => !v)}
                    className="pointer-events-auto rounded-full bg-slate-950 px-3 py-1.5 text-xs font-bold text-white shadow-md cursor-pointer"
                  >
                    {sheetExpanded ? "View Map" : "Book Ride"}
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Sheet (Mobile) / Right Booking Panel (Web) */}
            <div
              className={`z-20 bg-white ${
                mode === "web"
                  ? "w-full lg:w-[430px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 overflow-y-auto"
                  : `w-full rounded-t-3xl shadow-[0_-12px_36px_rgba(15,23,42,0.14)] transition-all ${
                      sheetExpanded || activeRide
                        ? "max-h-[65%] overflow-y-auto"
                        : "h-14 overflow-hidden"
                    }`
              }`}
            >
              {mode === "mobile" && (
                <div
                  onClick={() => setSheetExpanded((v) => !v)}
                  className="flex justify-center pt-2.5 pb-1 cursor-pointer"
                >
                  <div className="h-1.5 w-12 rounded-full bg-slate-300" />
                </div>
              )}

              {activeRide ? (
                /* ACTIVE RIDE TRACKING CARD */
                <div className="p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge tone={activeRide.status === "Searching" ? "amber" : "green"}>
                        {activeRide.status === "Searching"
                          ? "Finding Nearby Cab..."
                          : activeRide.status === "DriverAssigned"
                          ? "Driver Arriving in 3 min"
                          : "Trip In Progress"}
                      </Badge>
                      <h2 className="mt-1 text-base font-extrabold text-slate-900">
                        {activeRide.tierName} · {activeRide.bookingRef}
                      </h2>
                    </div>

                    <div className="rounded-2xl bg-slate-950 px-3 py-2 text-center text-white">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-lime-400">
                        Start OTP
                      </p>
                      <p className="text-base font-black tracking-widest">{activeRide.otp}</p>
                    </div>
                  </div>

                  {activeRide.driver ? (
                    <Card className="p-3.5 bg-slate-50 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime-400 font-black text-slate-950">
                          {activeRide.driver.name.slice(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-slate-900">
                            {activeRide.driver.name}
                          </p>
                          <p className="truncate text-xs text-slate-600">
                            {activeRide.driver.vehicle} · <b>{activeRide.driver.plate}</b>
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          {activeRide.driver.rating}
                        </span>
                        <p className="mt-0.5 text-[10px] text-slate-500">{activeRide.driver.trips} trips</p>
                      </div>
                    </Card>
                  ) : (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-lime-400 bg-lime-50 p-3 text-xs font-semibold text-slate-800">
                      <span className="h-2.5 w-2.5 rounded-full bg-lime-500 animate-ping" />
                      Broadcasting to nearby {activeRide.tierName} captains...
                    </div>
                  )}

                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate font-semibold">{activeRide.pickup.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Navigation className="h-3.5 w-3.5 text-slate-900 shrink-0" />
                      <span className="truncate font-semibold">{activeRide.dropoff.label}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200/70 pt-2">
                      <span className="text-slate-500">{activeRide.paymentMethod}</span>
                      <span className="text-sm font-black text-slate-900">₹{activeRide.fare}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {}}
                      className="text-xs"
                    >
                      <PhoneCall className="h-3.5 w-3.5" /> Call Captain
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs"
                      onClick={handleCancelActiveRide}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel Ride
                    </Button>
                  </div>

                  {activeRide.driver && (
                    <Button
                      className="w-full font-extrabold hover:opacity-90"
                      style={{
                        backgroundColor: "var(--theme-accent)",
                        color: "var(--theme-on-accent)",
                      }}
                      onClick={handleCompleteActiveRide}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Complete Demo Trip (₹{activeRide.fare})
                    </Button>
                  )}
                </div>
              ) : (
                /* BOOKING FLOW */
                <div className="p-4 space-y-3">
                  {/* Category Pills */}
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {CATEGORIES.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setCategory(cat)}
                          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                            active
                              ? "bg-slate-950 text-lime-400"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Pickup & Dropoff */}
                  <div className="space-y-2 rounded-2xl bg-slate-50 p-3 border border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
                      <Select
                        value={useGpsPickup && gpsPos ? "gps" : pickupIdx}
                        onChange={(e) => {
                          if (e.target.value === "gps") {
                            setUseGpsPickup(true);
                            connectGps();
                          } else {
                            setUseGpsPickup(false);
                            setPickupIdx(Number(e.target.value));
                          }
                        }}
                        className="h-9 border-0 bg-white text-xs font-semibold flex-1"
                      >
                        {useGpsPickup && gpsPos && (
                          <option value="gps">
                            Pickup: My Live GPS ({gpsPos.lat.toFixed(3)}, {gpsPos.lng.toFixed(3)})
                          </option>
                        )}
                        {DEMO_LOCATIONS.map((loc, idx) => (
                          <option key={loc.id} value={idx}>
                            Pickup: {loc.shortName}
                          </option>
                        ))}
                      </Select>
                      <button
                        type="button"
                        onClick={() => {
                          setUseGpsPickup(true);
                          connectGps();
                        }}
                        title="Detect Current GPS Location"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <LocateFixed className="h-4 w-4 text-blue-600" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-xs bg-slate-900 shrink-0" />
                      <Select
                        value={customDropoff ? "pin" : dropoffIdx}
                        onChange={(e) => {
                          if (e.target.value !== "pin") {
                            setCustomDropoff(null);
                            setDropoffIdx(Number(e.target.value));
                          }
                        }}
                        className="h-9 border-0 bg-white text-xs font-semibold flex-1"
                      >
                        {customDropoff && (
                          <option value="pin">
                            Drop: Pinned on Map ({customDropoff.lat.toFixed(3)}, {customDropoff.lng.toFixed(3)})
                          </option>
                        )}
                        {DEMO_LOCATIONS.map((loc, idx) => (
                          <option key={loc.id} value={idx}>
                            Drop: {loc.shortName}
                          </option>
                        ))}
                      </Select>
                    </div>
                    {gpsError && (
                      <p className="text-[11px] font-medium text-rose-600">{gpsError}</p>
                    )}
                    <p className="text-[10px] text-slate-400">
                      Tip: Tap anywhere on the map to pin a custom drop-off location.
                    </p>
                  </div>

                  {/* Vehicle Tiers */}
                  <div className="space-y-2">
                    {filteredTiers.map((tier) => {
                      const { raw, final, discount } = computeFare(tier);
                      const selected = selectedTier?.id === tier.id;
                      return (
                        <button
                          key={tier.id}
                          onClick={() => setSelectedTierId(tier.id)}
                          className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition cursor-pointer ${
                            selected
                              ? "border-slate-950 bg-lime-50/70 ring-1 ring-slate-950"
                              : "border-slate-200 bg-white hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-900">
                              {tier.iconKey === "bike" ? (
                                <Bike className="h-5 w-5" />
                              ) : tier.iconKey === "rental" ? (
                                <Timer className="h-5 w-5" />
                              ) : tier.category === "Airport" ? (
                                <Plane className="h-5 w-5" />
                              ) : (
                                <Car className="h-5 w-5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-extrabold text-slate-900">
                                  {tier.name}
                                </span>
                                {tier.badge && (
                                  <span className="rounded-full bg-lime-300/70 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950">
                                    {tier.badge}
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-[11px] text-slate-500">
                                {tier.etaMin} min away · {tier.seats} seats · {tier.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0 pl-2">
                            <p className="text-sm font-black text-slate-900">₹{final}</p>
                            {discount > 0 && (
                              <p className="text-[10px] text-slate-400 line-through">₹{raw}</p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Payment & Promo */}
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as "UPI" | "Ola Money" | "Cash" | "Card")
                      }
                      className="h-9 text-xs font-semibold"
                    >
                      <option value="UPI">UPI (GPay / PhonePe)</option>
                      <option value="Ola Money">Ola Money (₹{walletBalance})</option>
                      <option value="Cash">Cash</option>
                      <option value="Card">Card</option>
                    </Select>
                    <Input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo (e.g. RIDE50)"
                      className="h-9 text-xs font-semibold uppercase"
                    />
                  </div>

                  <Button
                    onClick={handleBookRide}
                    className="w-full h-12 rounded-2xl font-extrabold text-sm shadow-lg hover:opacity-90"
                    style={{
                      backgroundColor: "var(--theme-accent)",
                      color: "var(--theme-on-accent)",
                    }}
                  >
                    <span>Book {selectedTier?.name}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        );
      }}
    </AppModeShell>
  );
}
