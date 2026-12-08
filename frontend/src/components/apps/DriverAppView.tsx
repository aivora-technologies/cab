"use client";

import React, { useState } from "react";
import {
  Home,
  Wallet,
  Clock,
  FileCheck2,
  User,
  Power,
  MapPin,
  Navigation,
  Star,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  TrendingUp,
  Car,
  Banknote,
  Award,
  LocateFixed,
} from "lucide-react";
import { AppModeShell, type AppShellNavItem } from "@/components/shell/AppModeShell";
import { LiveRideMap } from "@/components/map/LiveRideMap";
import { useLiveGps } from "@/lib/use-live-gps";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import {
  DRIVER_INCOMING_QUEUE,
  INITIAL_DRIVER_LEDGER,
  type DriverIncomingRequest,
  type DriverLedgerItem,
} from "@/lib/ola-demo-data";

const NAV_ITEMS: AppShellNavItem[] = [
  { id: "home", label: "Duty", icon: Home },
  { id: "earnings", label: "Earnings", icon: Wallet },
  { id: "trips", label: "Trips", icon: Clock },
  { id: "vehicle", label: "Vehicle", icon: FileCheck2 },
  { id: "account", label: "Account", icon: User },
];

type ActiveTripState = {
  request: DriverIncomingRequest;
  step: "HeadingToPickup" | "Arrived" | "InProgress";
};

export function DriverAppView() {
  const [activeTab, setActiveTab] = useState("home");
  const [isOnline, setIsOnline] = useState(true);
  const [queue, setQueue] = useState<DriverIncomingRequest[]>(DRIVER_INCOMING_QUEUE);
  const [activeTrip, setActiveTrip] = useState<ActiveTripState | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const { status: gpsStatus, position: gpsPos, connectGps } = useLiveGps();

  const [todayEarnings, setTodayEarnings] = useState(1485);
  const [weekEarnings, setWeekEarnings] = useState(9840);
  const [walletBalance, setWalletBalance] = useState(2140);
  const [todayTripsCount, setTodayTripsCount] = useState(6);
  const [ledger, setLedger] = useState<DriverLedgerItem[]>(INITIAL_DRIVER_LEDGER);
  const [completedTrips, setCompletedTrips] = useState<
    { id: string; passenger: string; route: string; payout: number; time: string }[]
  >([
    {
      id: "OLA-88412",
      passenger: "Aarav Mehta",
      route: "Indiranagar → MG Road",
      payout: 183,
      time: "10:04 AM",
    },
    {
      id: "OLA-88390",
      passenger: "Sneha Iyer",
      route: "Koramangala → Whitefield ITPL",
      payout: 312,
      time: "08:15 AM",
    },
  ]);

  const currentOffer = !activeTrip && isOnline ? queue[0] ?? null : null;

  const handleAccept = (req: DriverIncomingRequest) => {
    setActiveTrip({ request: req, step: "HeadingToPickup" });
    setQueue((prev) => prev.filter((q) => q.id !== req.id));
    setOtpInput("");
    setOtpError(null);
  };

  const handleDecline = (reqId: string) => {
    setQueue((prev) => {
      const rest = prev.filter((q) => q.id !== reqId);
      const declined = prev.find((q) => q.id === reqId);
      return declined ? [...rest, declined] : rest;
    });
  };

  const handleStartTrip = () => {
    if (!activeTrip) return;
    if (otpInput.trim() !== activeTrip.request.otp) {
      setOtpError(`Invalid OTP. Demo rider OTP is ${activeTrip.request.otp}`);
      return;
    }
    setOtpError(null);
    setActiveTrip({ ...activeTrip, step: "InProgress" });
  };

  const handleCompleteTrip = () => {
    if (!activeTrip) return;
    const payout = activeTrip.request.estimatedPayout;
    setTodayEarnings((e) => e + payout);
    setWeekEarnings((e) => e + payout);
    setWalletBalance((w) => w + payout);
    setTodayTripsCount((c) => c + 1);
    setLedger((prev) => [
      {
        id: `dl-${Date.now()}`,
        title: `Trip · ${activeTrip.request.pickup.shortName} → ${activeTrip.request.dropoff.shortName}`,
        subtitle: `${activeTrip.request.paymentMethod} · Net Captain Payout`,
        amount: payout,
        type: "credit",
        timeLabel: "Just now",
      },
      ...prev,
    ]);
    setCompletedTrips((prev) => [
      {
        id: `OLA-${Math.floor(10000 + Math.random() * 89999)}`,
        passenger: activeTrip.request.passengerName,
        route: `${activeTrip.request.pickup.shortName} → ${activeTrip.request.dropoff.shortName}`,
        payout,
        time: "Just now",
      },
      ...prev,
    ]);
    setActiveTrip(null);
  };

  const handleInstantPayout = () => {
    if (walletBalance <= 0) return;
    const amt = walletBalance;
    setWalletBalance(0);
    setLedger((prev) => [
      {
        id: `dl-${Date.now()}`,
        title: "Instant Bank Payout (HDFC •••• 4419)",
        subtitle: "IMPS Transfer Initiated",
        amount: -amt,
        type: "payout",
        timeLabel: "Just now",
      },
      ...prev,
    ]);
  };

  return (
    <AppModeShell
      appType="driver"
      appTitle="Ola OS Partner"
      appSubtitle="Driver Captain App"
      accentColor="#38bdf8"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerRight={
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
            isOnline ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isOnline ? "bg-emerald-600 animate-pulse" : "bg-slate-500"
            }`}
          />
          {isOnline ? "ON DUTY" : "OFFLINE"}
        </span>
      }
    >
      {(mode) => {
        // --- EARNINGS TAB ---
        if (activeTab === "earnings") {
          const streakTarget = 8;
          const streakPct = Math.min(100, Math.round((todayTripsCount / streakTarget) * 100));
          return (
            <div className="mx-auto max-w-4xl space-y-4 p-4 pb-20">
              <div className="grid grid-cols-3 gap-2.5">
                <Card className="p-3.5 bg-slate-950 text-white border-0">
                  <p className="text-[11px] font-semibold text-slate-400">Today</p>
                  <p className="mt-1 text-xl font-black text-lime-400">₹{todayEarnings}</p>
                </Card>
                <Card className="p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">This Week</p>
                  <p className="mt-1 text-xl font-black text-slate-900">₹{weekEarnings}</p>
                </Card>
                <Card className="p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">Withdrawable</p>
                  <p className="mt-1 text-xl font-black text-emerald-600">₹{walletBalance}</p>
                </Card>
              </div>

              {/* Daily Streak Bonus */}
              <Card className="p-4 space-y-2.5 border-l-4 border-l-sky-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-sky-600" />
                    <span className="text-xs font-extrabold text-slate-900">
                      Daily Streak Incentive (+₹300 Bonus)
                    </span>
                  </div>
                  <Badge tone="blue">
                    {todayTripsCount}/{streakTarget} Rides
                  </Badge>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-sky-500 transition-all"
                    style={{ width: `${streakPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Complete {Math.max(0, streakTarget - todayTripsCount)} more rides before 11:59 PM to unlock ₹300 bonus.
                </p>
              </Card>

              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">Payout & Trip Ledger</h2>
                <Button
                  size="sm"
                  disabled={walletBalance <= 0}
                  onClick={handleInstantPayout}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Banknote className="h-3.5 w-3.5" /> Instant Payout (₹{walletBalance})
                </Button>
              </div>

              <Card className="divide-y divide-slate-100 px-4">
                {ledger.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.subtitle} · {item.timeLabel}
                      </p>
                    </div>
                    <span
                      className={`font-extrabold ${
                        item.amount >= 0 ? "text-emerald-600" : "text-slate-700"
                      }`}
                    >
                      {item.amount >= 0 ? `+₹${item.amount}` : `-₹${Math.abs(item.amount)}`}
                    </span>
                  </div>
                ))}
              </Card>
            </div>
          );
        }

        // --- TRIPS TAB ---
        if (activeTab === "trips") {
          return (
            <div className="mx-auto max-w-3xl space-y-3 p-4 pb-20">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-extrabold text-slate-900">Completed Trips</h1>
                <Badge tone="green">{completedTrips.length} today</Badge>
              </div>
              {completedTrips.map((t) => (
                <Card key={t.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">
                      {t.id} · {t.passenger}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">{t.route}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{t.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-emerald-600">+₹{t.payout}</p>
                    <Badge tone="green">Settled</Badge>
                  </div>
                </Card>
              ))}
            </div>
          );
        }

        // --- VEHICLE & DOCS TAB ---
        if (activeTab === "vehicle") {
          return (
            <div className="mx-auto max-w-3xl space-y-4 p-4 pb-20">
              <Card className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                    <Car className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Maruti Dzire Tour S (CNG)
                    </h2>
                    <p className="text-xs text-slate-500">Plate: KA 03 MN 4821 · Prime Sedan</p>
                  </div>
                </div>
                <Badge tone="green">Active</Badge>
              </Card>

              <Card className="p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Compliance & Documents
                </h3>
                {[
                  { doc: "Driving License (KA03-2019-004821)", exp: "Valid till Mar 2032" },
                  { doc: "Vehicle Registration (RC)", exp: "Verified" },
                  { doc: "Commercial Insurance", exp: "Valid till Nov 2027" },
                  { doc: "All-India Tourist Permit", exp: "Active" },
                ].map((d) => (
                  <div
                    key={d.doc}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{d.doc}</p>
                      <p className="text-[11px] text-slate-500">{d.exp}</p>
                    </div>
                    <Badge tone="green">
                      <ShieldCheck className="h-3 w-3" /> Verified
                    </Badge>
                  </div>
                ))}
              </Card>
            </div>
          );
        }

        // --- ACCOUNT TAB ---
        if (activeTab === "account") {
          return (
            <div className="mx-auto max-w-2xl space-y-4 p-4 pb-20">
              <Card className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500 text-xl font-black text-white">
                    R
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">Rajesh Kumar</h2>
                    <p className="text-xs text-slate-500">+91 98450 11234 · Partner ID #CAP-4821</p>
                    <Badge tone="amber" className="mt-1">
                      ★ 4.92 Gold Captain
                    </Badge>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-3 gap-2.5">
                <Card className="p-3.5 text-center">
                  <p className="text-lg font-black text-slate-900">1,842</p>
                  <p className="text-[11px] text-slate-500">Total Trips</p>
                </Card>
                <Card className="p-3.5 text-center">
                  <p className="text-lg font-black text-emerald-600">96%</p>
                  <p className="text-[11px] text-slate-500">Acceptance</p>
                </Card>
                <Card className="p-3.5 text-center">
                  <p className="text-lg font-black text-slate-900">1.2%</p>
                  <p className="text-[11px] text-slate-500">Cancellation</p>
                </Card>
              </div>
            </div>
          );
        }

        // --- DUTY HOME TAB ---
        return (
          <div
            className={`relative flex h-full w-full ${
              mode === "web" ? "flex-col lg:flex-row min-h-[calc(100dvh-5rem)]" : "flex-col"
            }`}
          >
            <div
              className={`relative flex-1 ${
                mode === "web" ? "min-h-[340px] lg:min-h-[620px]" : "min-h-[240px]"
              }`}
            >
              <LiveRideMap
                center={[gpsPos?.lat ?? 12.9716, gpsPos?.lng ?? 77.6246]}
                userGps={gpsPos}
                pickup={
                  activeTrip
                    ? {
                        lat: activeTrip.request.pickup.lat,
                        lng: activeTrip.request.pickup.lng,
                        label: activeTrip.request.pickup.shortName,
                      }
                    : currentOffer
                    ? {
                        lat: currentOffer.pickup.lat,
                        lng: currentOffer.pickup.lng,
                        label: currentOffer.pickup.shortName,
                      }
                    : null
                }
                dropoff={
                  activeTrip
                    ? {
                        lat: activeTrip.request.dropoff.lat,
                        lng: activeTrip.request.dropoff.lng,
                        label: activeTrip.request.dropoff.shortName,
                      }
                    : currentOffer
                    ? {
                        lat: currentOffer.dropoff.lat,
                        lng: currentOffer.dropoff.lng,
                        label: currentOffer.dropoff.shortName,
                      }
                    : null
                }
                drivers={[
                  {
                    id: "you",
                    name: "You (Rajesh · Dzire)",
                    lat: gpsPos?.lat ?? 12.9716,
                    lng: gpsPos?.lng ?? 77.6246,
                    vehicleType: "Sedan",
                    status: isOnline ? "Online" : "Offline",
                  },
                ]}
              />

              {/* Floating Top Duty Controls */}
              <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="rounded-full bg-white/95 px-3.5 py-2 shadow-lg flex items-center gap-2 text-xs font-extrabold text-slate-900">
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                    <span>₹{todayEarnings} today ({todayTripsCount} rides)</span>
                  </div>
                  <button
                    onClick={connectGps}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-[11px] font-extrabold shadow-lg cursor-pointer transition ${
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
                      : "Sync GPS"}
                  </button>
                </div>

                <button
                  onClick={() => setIsOnline((v) => !v)}
                  disabled={!!activeTrip}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold text-white shadow-lg transition cursor-pointer ${
                    activeTrip
                      ? "bg-amber-600"
                      : isOnline
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-slate-900 hover:bg-slate-800"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {activeTrip ? "On Active Trip" : isOnline ? "Online · Go Offline" : "Go Online"}
                </button>
              </div>
            </div>

            {/* Driver Bottom Sheet / Right Side Panel */}
            <div
              className={`z-20 bg-white p-4 space-y-4 ${
                mode === "web"
                  ? "w-full lg:w-[430px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 overflow-y-auto"
                  : "w-full rounded-t-3xl max-h-[60%] overflow-y-auto shadow-[0_-12px_36px_rgba(15,23,42,0.14)]"
              }`}
            >
              {activeTrip ? (
                /* ACTIVE TRIP STEPPER */
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge tone="amber">{activeTrip.step}</Badge>
                      <h2 className="mt-1 text-base font-extrabold text-slate-900">
                        {activeTrip.request.passengerName} (★ {activeTrip.request.passengerRating})
                      </h2>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-emerald-600">
                        ₹{activeTrip.request.estimatedPayout}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {activeTrip.request.paymentMethod}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="font-semibold">{activeTrip.request.pickup.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Navigation className="h-3.5 w-3.5 text-slate-900 shrink-0" />
                      <span className="font-semibold">{activeTrip.request.dropoff.label}</span>
                    </div>
                  </div>

                  {activeTrip.step === "HeadingToPickup" && (
                    <Button
                      onClick={() => setActiveTrip({ ...activeTrip, step: "Arrived" })}
                      className="w-full h-12 rounded-2xl bg-slate-950 text-white font-extrabold"
                    >
                      Mark Arrived at Pickup
                    </Button>
                  )}

                  {activeTrip.step === "Arrived" && (
                    <div className="space-y-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">Enter 4-Digit Rider OTP</span>
                        <span className="text-[11px] font-semibold text-sky-700">
                          Demo OTP: {activeTrip.request.otp}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value)}
                          placeholder="e.g. 5692"
                          maxLength={4}
                          className="h-10 text-center font-black tracking-widest"
                        />
                        <Button
                          onClick={handleStartTrip}
                          className="bg-sky-600 hover:bg-sky-700 text-white shrink-0"
                        >
                          Start Trip
                        </Button>
                      </div>
                      {otpError && (
                        <p className="text-xs font-semibold text-rose-600">{otpError}</p>
                      )}
                    </div>
                  )}

                  {activeTrip.step === "InProgress" && (
                    <Button
                      onClick={handleCompleteTrip}
                      className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Complete Trip (+₹
                      {activeTrip.request.estimatedPayout})
                    </Button>
                  )}
                </div>
              ) : !isOnline ? (
                <div className="py-6 text-center space-y-2">
                  <Power className="mx-auto h-9 w-9 text-slate-300" />
                  <h3 className="text-sm font-extrabold text-slate-900">You are Offline</h3>
                  <p className="text-xs text-slate-500">
                    Tap <b>Go Online</b> to start receiving ride requests in Bengaluru.
                  </p>
                </div>
              ) : currentOffer ? (
                /* INCOMING RIDE REQUEST CARD */
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <Badge tone="green">NEW RIDE REQUEST · {currentOffer.pickupEtaMin} MIN AWAY</Badge>
                    <span className="text-lg font-black text-emerald-600">
                      ₹{currentOffer.estimatedPayout}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">
                        {currentOffer.passengerName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {currentOffer.tierName} · {currentOffer.distanceKm} km ·{" "}
                        {currentOffer.paymentMethod}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      {currentOffer.passengerRating}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="font-semibold">{currentOffer.pickup.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Navigation className="h-3.5 w-3.5 text-slate-900 shrink-0" />
                      <span className="font-semibold">{currentOffer.dropoff.label}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleDecline(currentOffer.id)}
                      className="text-rose-600 border-rose-200 hover:bg-rose-50"
                    >
                      <XCircle className="h-4 w-4" /> Skip
                    </Button>
                    <Button
                      onClick={() => handleAccept(currentOffer)}
                      className="col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Accept Ride
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center space-y-2">
                  <span className="inline-block h-3 w-3 rounded-full bg-emerald-500 animate-ping" />
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Scanning High-Demand Zones...
                  </h3>
                  <p className="text-xs text-slate-500">
                    High surge around Indiranagar & Koramangala.
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      }}
    </AppModeShell>
  );
}
