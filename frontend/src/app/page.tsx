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
} from "lucide-react";
import { DEMO_LOCATIONS, RIDE_TIERS } from "@/lib/ola-demo-data";
import { useThemeStore } from "@/lib/theme-store";
import { Badge, Button, Card, Select } from "@/components/ui/primitives";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";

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
  const [previewApp, setPreviewApp] = useState<"customer" | "driver" | "vendor">("customer");

  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  const pickup = DEMO_LOCATIONS[pickupIdx];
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
                    value={pickupIdx}
                    onChange={(e) => setPickupIdx(Number(e.target.value))}
                    className="h-9 border-0 bg-transparent px-0 text-xs font-bold text-slate-900 focus:ring-0"
                  >
                    {DEMO_LOCATIONS.map((loc, idx) => (
                      <option key={loc.id} value={idx}>
                        From: {loc.shortName}
                      </option>
                    ))}
                  </Select>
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

      {/* Stats Strip */}
      <section className="border-y border-slate-200/80 bg-white py-9">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:grid-cols-4 sm:px-6">
          {[
            { value: "250K+", label: "Daily Rides Completed" },
            { value: "45+", label: "Cities Across India" },
            { value: "4.9 ★", label: "Average Captain Rating" },
            { value: "< 3 min", label: "Average City Pickup ETA" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              whileHover={{ scale: 1.04 }}
              className="rounded-2xl p-3 transition"
              style={{ backgroundColor: softBg }}
            >
              <p className="text-2xl sm:text-3xl font-black text-slate-950">{stat.value}</p>
              <p className="mt-1 text-xs font-bold text-slate-700">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Services / Ride Verticals */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <span
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold"
            style={{ backgroundColor: softBg, color: "#111827" }}
          >
            EVERY RIDE YOU NEED
          </span>
          <h2 className="text-3xl font-black tracking-tight text-slate-950">
            One Platform. Every Way to Move.
          </h2>
          <p className="text-sm text-slate-600">
            Whether it&apos;s a quick 10-minute auto hop, an airport transfer, or an outstation
            weekend getaway—we have a cab ready around the corner.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Car,
              title: "Daily City Cabs",
              desc: "AC Mini, Prime Sedan & 6-Seater Prime SUVs with verified captains and transparent upfront fares.",
              tag: "From ₹55",
            },
            {
              icon: Bike,
              title: "Auto & Bike Express",
              desc: "Beat peak traffic with doorstep autos and rapid bike taxis at pocket-friendly rates.",
              tag: "From ₹20",
            },
            {
              icon: Plane,
              title: "Airport Transfers",
              desc: "Zero-surge flat airport drops and pickups with real-time flight delay tracking.",
              tag: "Zero Surge",
            },
            {
              icon: Timer,
              title: "Hourly Rentals",
              desc: "Keep one cab and driver for 2, 4, or 8 hours for errands, meetings, and multi-stop days.",
              tag: "Multi-Stop",
            },
            {
              icon: Navigation,
              title: "Outstation Intercity",
              desc: "Comfortable one-way and round-trip highway cabs with 24x7 roadside support.",
              tag: "₹15/km",
            },
            {
              icon: Building2,
              title: "Corporate Travel",
              desc: "Centralized GST invoicing, employee ride policies, and priority executive fleet.",
              tag: "Enterprise",
            },
          ].map((svc) => {
            const Icon = svc.icon;
            return (
              <motion.div key={svc.title} whileHover={{ y: -4 }} transition={{ duration: 0.18 }}>
                <Card className="h-full p-5 flex flex-col justify-between gap-4 bg-white hover:shadow-xl transition">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-2xs"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge tone="neutral">{svc.tag}</Badge>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-950">{svc.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{svc.desc}</p>
                  </div>
                  <Link
                    href="/customer"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-950 hover:underline"
                  >
                    Book Now <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3 Dedicated Apps Section (White & Yellow Premium Cards) */}
      <section id="apps" className="border-y border-slate-200/80 py-16" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
                <Smartphone className="h-3.5 w-3.5" />
                <span>MOBILE-FIRST ON PHONE · INSTANT SWITCH TO WEB VIEW</span>
              </div>
              <h2 className="text-3xl font-black tracking-tight text-slate-950">
                Three Purpose-Built Apps. One Seamless Experience.
              </h2>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs">
              <Monitor className="h-4 w-4" />
              <span>1-tap Mobile / Web View toggle inside every app</span>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Customer Rider App",
                href: "/customer",
                icon: Car,
                points: [
                  "Live GPS map & nearby cab radar",
                  "Auto, Mini, Sedan, SUV, Bike & Rentals",
                  "4-digit Start OTP, UPI/Wallet & Promos",
                  "My Rides, Invoices & SOS Contacts",
                ],
                cta: "Launch Customer App",
              },
              {
                title: "Driver Captain App",
                href: "/driver",
                icon: UserCheck,
                points: [
                  "1-tap Go Online / Offline duty cockpit",
                  "Incoming ride cards with Accept / Skip",
                  "OTP verification & step-by-step trip flow",
                  "Daily streak bonus & instant bank payout",
                ],
                cta: "Launch Driver App",
              },
              {
                title: "Vendor & Fleet App",
                href: "/vendor",
                icon: Users,
                points: [
                  "Real-time fleet gross & commission KPIs",
                  "Onboard & monitor multiple drivers",
                  "Register cabs, EVs, autos & compliance",
                  "Live booking feed & weekly settlements",
                ],
                cta: "Launch Vendor App",
              },
            ].map((app) => {
              const Icon = app.icon;
              return (
                <motion.div key={app.title} whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
                  <Card className="h-full border-white bg-white p-6 flex flex-col justify-between gap-6 shadow-md">
                    <div className="space-y-4">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="text-xl font-black text-slate-950">{app.title}</h3>
                      <ul className="space-y-2 text-xs text-slate-600">
                        {app.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link href={app.href}>
                      <Button
                        className="w-full font-extrabold text-xs shadow-sm hover:opacity-90"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        {app.cta} <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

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

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-extrabold text-slate-900">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-lg"
              style={{ backgroundColor: accent, color: textOnAccent }}
            >
              <Car className="h-3.5 w-3.5" />
            </span>
            <span>Ola OS Mobility</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-bold">
            <Link href="/customer" className="hover:text-slate-950">Customer App</Link>
            <Link href="/driver" className="hover:text-slate-950">Driver App</Link>
            <Link href="/vendor" className="hover:text-slate-950">Vendor App</Link>
            <Link href="/login" className="hover:text-slate-950">Sign In</Link>
          </div>
          <p>© {new Date().getFullYear()} Ola OS Cabs. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
