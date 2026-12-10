"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Car,
  Bike,
  Plane,
  Timer,
  Navigation,
  ShieldCheck,
  Smartphone,
  Monitor,
  MapPin,
  Users,
  Building2,
  UserCheck,
  CheckCircle2,
  Zap,
  PhoneCall,
  Sparkles,
  LocateFixed,
} from "lucide-react";
import { DEMO_LOCATIONS, RIDE_TIERS } from "@/lib/ola-demo-data";
import { useThemeStore } from "@/lib/theme-store";
import { useLiveGps } from "@/lib/use-live-gps";
import { LiveRideMap } from "@/components/map/LiveRideMap";
import { Badge, Button, Card, Select } from "@/components/ui/primitives";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumStatsStrip } from "@/components/landing/PremiumStatsStrip";
import { PremiumServicesSection } from "@/components/landing/PremiumServicesSection";
import { PremiumMediaGallery } from "@/components/landing/PremiumMediaGallery";
import { PremiumAppsSection } from "@/components/landing/PremiumAppsSection";
import { PremiumFooter } from "@/components/landing/PremiumFooter";

function calcKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.max(2.5, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10);
}

export default function CabBusinessHomePage() {
  const [pickupIdx, setPickupIdx] = useState(0);
  const [dropoffIdx, setDropoffIdx] = useState(2);
  const [useGps, setUseGps] = useState(false);
  const [previewApp, setPreviewApp] = useState<"customer" | "driver" | "vendor">("customer");

  const { status: gpsStatus, position: gpsPos, connectGps } = useLiveGps();

  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  const pickup = useMemo(() => {
    if (useGps && gpsPos) {
      return {
        id: "gps",
        label: "My Live GPS Location",
        shortName: "My Live GPS",
        area: "Device GPS",
        lat: gpsPos.lat,
        lng: gpsPos.lng,
      };
    }
    return DEMO_LOCATIONS[pickupIdx];
  }, [useGps, gpsPos, pickupIdx]);
  const dropoff = DEMO_LOCATIONS[dropoffIdx];
  const distanceKm = useMemo(
    () => calcKm(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng),
    [pickup, dropoff]
  );

  const quickEstimates = useMemo(
    () =>
      RIDE_TIERS.slice(0, 4).map((t) => ({
        ...t,
        fare: Math.round(t.baseFare + t.perKm * distanceKm),
      })),
    [distanceKm]
  );

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      {/* Premium White & Yellow Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-amber-50/40 to-white">
        {/* Animated Ambient Accent Orbs */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-28 -right-24 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{ backgroundColor: softBg }}
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.25, 0.45, 0.25] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-32 -left-24 h-[380px] w-[380px] rounded-full blur-3xl"
          style={{ backgroundColor: softBg }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          {/* Left: Headline + Interactive Fare Estimator */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="space-y-6 lg:col-span-7"
          >
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold shadow-xs"
              style={{
                backgroundColor: softBg,
                borderColor: accent,
                color: "#111827",
              }}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>2-Min Pickup · Zero Hidden Surge · 24x7 Airport &amp; City Cabs</span>
            </div>

            <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl leading-[1.06]">
              Rides in Minutes.{" "}
              <span
                className="inline-block rounded-2xl px-3 py-0.5 shadow-xs"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                Built for Every Mile.
              </span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-slate-600 leading-relaxed">
              Book daily AC cabs, autos, bike express, hourly rentals, and outstation rides—or
              drive and manage your fleet with our mobile-first Customer, Driver, and Vendor apps.
            </p>

            {/* Interactive Quick Cab Fare Estimator */}
            <Card className="border-slate-200/90 bg-white/95 p-4 sm:p-5 shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur-md space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-900">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: accent }} />
                  Instant Fare Estimator
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                  Est. Distance: <b>{distanceKm} km</b>
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1">
                  <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                  <Select
                    value={useGps && gpsPos ? "gps" : pickupIdx}
                    onChange={(e) => {
                      if (e.target.value === "gps") {
                        setUseGps(true);
                        connectGps();
                      } else {
                        setUseGps(false);
                        setPickupIdx(Number(e.target.value));
                      }
                    }}
                    className="h-9 border-0 bg-transparent px-0 text-xs font-bold text-slate-900 focus:ring-0 flex-1"
                  >
                    {useGps && gpsPos && (
                      <option value="gps">
                        From: My Live GPS ({gpsPos.lat.toFixed(3)}, {gpsPos.lng.toFixed(3)})
                      </option>
                    )}
                    {DEMO_LOCATIONS.map((loc, idx) => (
                      <option key={loc.id} value={idx}>
                        From: {loc.shortName}
                      </option>
                    ))}
                  </Select>
                  <button
                    type="button"
                    onClick={() => {
                      setUseGps(true);
                      connectGps();
                    }}
                    title="Connect Live GPS"
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold shrink-0 cursor-pointer transition ${
                      gpsStatus === "connected"
                        ? "bg-blue-600 text-white"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <LocateFixed className="h-3 w-3" />
                    {gpsStatus === "locating" ? "..." : gpsStatus === "connected" ? "GPS" : "Locate"}
                  </button>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1">
                  <Navigation className="h-4 w-4 text-slate-900 shrink-0" />
                  <Select
                    value={dropoffIdx}
                    onChange={(e) => setDropoffIdx(Number(e.target.value))}
                    className="h-9 border-0 bg-transparent px-0 text-xs font-bold text-slate-900 focus:ring-0"
                  >
                    {DEMO_LOCATIONS.map((loc, idx) => (
                      <option key={loc.id} value={idx}>
                        To: {loc.shortName}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Embedded Live GPS Route Map */}
              <div className="h-44 w-full overflow-hidden rounded-2xl border border-slate-200/90 shadow-inner">
                <LiveRideMap
                  center={[pickup.lat, pickup.lng]}
                  pickup={{ lat: pickup.lat, lng: pickup.lng, label: pickup.shortName }}
                  dropoff={{ lat: dropoff.lat, lng: dropoff.lng, label: dropoff.shortName }}
                  userGps={gpsPos}
                  drivers={[
                    { id: "h1", name: "Mini · 2 min", lat: pickup.lat + 0.004, lng: pickup.lng + 0.005, vehicleType: "Mini" },
                    { id: "h2", name: "Auto · 1 min", lat: pickup.lat - 0.005, lng: pickup.lng + 0.003, vehicleType: "Auto" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {quickEstimates.map((item, idx) => (
                  <motion.div key={item.id} whileHover={{ y: -3 }}>
                    <Link
                      href="/customer"
                      className="block rounded-xl border p-2.5 text-left transition shadow-2xs hover:shadow-md"
                      style={
                        idx === 1
                          ? { backgroundColor: softBg, borderColor: accent }
                          : { backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }
                      }
                    >
                      <p className="text-[11px] font-bold text-slate-700">{item.name}</p>
                      <p className="mt-0.5 text-base font-black text-slate-950">₹{item.fare}</p>
                      <p className="text-[10px] font-medium text-slate-500">{item.etaMin} min away</p>
                    </Link>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link href="/customer" className="flex-1 sm:flex-none">
                  <Button
                    className="w-full sm:w-auto h-11 rounded-xl px-6 text-xs font-black shadow-md hover:opacity-90"
                    style={{ backgroundColor: accent, color: textOnAccent }}
                  >
                    Book Ride in Customer App <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/vendor">
                  <Button
                    variant="outline"
                    className="h-11 rounded-xl border-slate-300 bg-white px-5 text-xs font-bold text-slate-900 hover:bg-slate-50"
                  >
                    Attach Fleet / Vendor App
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>

          {/* Right: Animated Interactive 3-in-1 App Showcase Phone Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5 flex flex-col items-center"
          >
            {/* App Selector Pills */}
            <div className="mb-3 flex items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
              {(
                [
                  { id: "customer", label: "Customer App" },
                  { id: "driver", label: "Driver App" },
                  { id: "vendor", label: "Vendor App" },
                ] as const
              ).map((tab) => {
                const active = previewApp === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setPreviewApp(tab.id)}
                    className="rounded-full px-3 py-1.5 text-[11px] font-extrabold transition cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: accent, color: textOnAccent }
                        : { color: "#475569" }
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="w-full max-w-[345px] rounded-[2.6rem] border-[7px] border-slate-900 bg-white text-slate-900 shadow-[0_28px_70px_rgba(15,23,42,0.16)] overflow-hidden"
            >
              <div
                className="p-4 flex items-center justify-between border-b border-black/5"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">
                    {previewApp === "customer"
                      ? "Rider PWA"
                      : previewApp === "driver"
                      ? "Captain App"
                      : "Fleet Vendor"}
                  </p>
                  <h3 className="text-base font-black">
                    {previewApp === "customer"
                      ? "Ola OS Rider"
                      : previewApp === "driver"
                      ? "Ola OS Partner"
                      : "Ola OS Fleet"}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-extrabold text-slate-900 shadow-2xs">
                  <Smartphone className="h-3 w-3" /> Mobile / Web
                </span>
              </div>

              {previewApp === "customer" && (
                <div className="p-4 space-y-3 bg-slate-50">
                  <div className="rounded-2xl bg-white p-3 border border-slate-200/80 space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Indiranagar → BLR Airport</span>
                      <span className="text-emerald-600">3 min away</span>
                    </div>
                    <p className="text-[11px] text-slate-500">4-digit OTP · Live GPS · UPI / Cash</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                    <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                      <p>🛺 Auto</p>
                      <p className="text-emerald-600 font-black mt-0.5">₹149</p>
                    </div>
                    <div
                      className="rounded-xl p-2.5 border-2"
                      style={{ backgroundColor: softBg, borderColor: accent }}
                    >
                      <p>🚕 Mini</p>
                      <p className="text-slate-950 font-black mt-0.5">₹199</p>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                      <p>🚙 Prime</p>
                      <p className="text-slate-950 font-black mt-0.5">₹289</p>
                    </div>
                  </div>
                  <Link href="/customer" className="block">
                    <Button
                      className="w-full font-extrabold text-xs"
                      style={{ backgroundColor: accent, color: textOnAccent }}
                    >
                      Open Customer App UI <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              )}

              {previewApp === "driver" && (
                <div className="p-4 space-y-3 bg-slate-50">
                  <div className="flex items-center justify-between rounded-2xl bg-emerald-600 p-3 text-white">
                    <div>
                      <p className="text-[10px] font-bold uppercase opacity-80">Today&apos;s Earnings</p>
                      <p className="text-xl font-black">₹1,485</p>
                    </div>
                    <Badge tone="green">ON DUTY</Badge>
                  </div>
                  <div className="rounded-2xl bg-white p-3 border border-slate-200 space-y-1 text-xs">
                    <p className="font-extrabold text-slate-900">Incoming: Ananya (★ 4.92)</p>
                    <p className="text-slate-500">Indiranagar → Whitefield · Payout ₹285</p>
                  </div>
                  <Link href="/driver" className="block">
                    <Button
                      className="w-full font-extrabold text-xs"
                      style={{ backgroundColor: accent, color: textOnAccent }}
                    >
                      Open Driver App UI <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              )}

              {previewApp === "vendor" && (
                <div className="p-4 space-y-3 bg-slate-50">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-2xl bg-white p-3 border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-500">Fleet Gross</p>
                      <p className="text-lg font-black text-slate-900">₹8,890</p>
                    </div>
                    <div className="rounded-2xl bg-white p-3 border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-500">Active Cabs</p>
                      <p className="text-lg font-black text-emerald-600">3 / 4 Online</p>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white p-3 border border-slate-200 text-xs">
                    <p className="font-bold text-slate-900">Manage Drivers, Vehicles &amp; Payouts</p>
                    <p className="text-slate-500 mt-0.5">25% automated operator commission</p>
                  </div>
                  <Link href="/vendor" className="block">
                    <Button
                      className="w-full font-extrabold text-xs"
                      style={{ backgroundColor: accent, color: textOnAccent }}
                    >
                      Open Vendor App UI <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Premium Animated Stats Strip */}
      <PremiumStatsStrip />

      {/* Premium Animated Services / Ride Verticals */}
      <PremiumServicesSection />

      {/* Compact Fleet Photos & Motion Video Reels */}
      <PremiumMediaGallery />

      {/* Premium Animated 3 Dedicated Apps Section */}
      <PremiumAppsSection />

      {/* Safety Section */}
      <section id="safety" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Card
          className="p-6 sm:p-10 grid gap-6 md:grid-cols-12 md:items-center shadow-lg"
          style={{ backgroundColor: softBg, borderColor: accent }}
        >
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-700 shadow-2xs">
              <ShieldCheck className="h-4 w-4" /> SAFETY FIRST, EVERY RIDE
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950">
              Verified Captains, 4-Digit Start OTP &amp; 24x7 SOS Support
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 max-w-2xl">
              Every ride starts only after OTP verification, includes live GPS trip sharing with
              family, and connects directly to our 24x7 Safety Response Team.
            </p>
          </div>
          <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-2.5">
            <Link href="/customer">
              <Button
                className="w-full font-extrabold text-xs shadow-sm"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                Book a Safe Ride Now
              </Button>
            </Link>
            <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">
              <PhoneCall className="h-4 w-4 text-emerald-600" /> 24x7 Helpline: 1800-102-RIDE
            </div>
          </div>
        </Card>
      </section>

      {/* Enterprise 4-Column Footer */}
      <PremiumFooter />
    </div>
  );
}
