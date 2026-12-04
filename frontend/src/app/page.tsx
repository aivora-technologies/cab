"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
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
  Star,
  MapPin,
  Clock,
  Users,
  Building2,
  UserCheck,
  CheckCircle2,
  Zap,
  PhoneCall,
} from "lucide-react";
import { DEMO_LOCATIONS, RIDE_TIERS } from "@/lib/ola-demo-data";
import { Badge, Button, Card, Select } from "@/components/ui/primitives";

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
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-lime-400 shadow-sm">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-950">
                Ola<span className="text-lime-600">Move</span>
              </span>
              <span className="ml-2 hidden rounded-full bg-lime-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-900 sm:inline">
                CITY &amp; OUTSTATION CABS
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#services" className="hover:text-slate-950">Ride Verticals</a>
            <a href="#apps" className="hover:text-slate-950">Customer / Driver / Vendor Apps</a>
            <a href="#safety" className="hover:text-slate-950">Safety</a>
            <Link href="/login" className="hover:text-slate-950">Account Login</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/driver"
              className="hidden sm:inline-flex rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              Drive with Us
            </Link>
            <Link href="/customer">
              <Button className="h-10 rounded-xl bg-slate-950 px-4 text-xs font-extrabold text-lime-400 hover:bg-slate-900">
                Book a Ride <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-lime-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          {/* Left: Headline + Interactive Fare Estimator */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3.5 py-1.5 text-xs font-bold text-lime-300">
              <Zap className="h-3.5 w-3.5" />
              <span>2-Min Pickup · Zero Hidden Surge · 24x7 Airport &amp; City Cabs</span>
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl leading-[1.06]">
              Rides in Minutes.{" "}
              <span className="text-lime-400">Built for Every Mile.</span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Book daily AC cabs, autos, bike express, hourly rentals, and outstation rides—or
              drive and manage your fleet with our mobile-first Customer, Driver, and Vendor apps.
            </p>

            {/* Interactive Quick Cab Fare Estimator */}
            <Card className="border-white/10 bg-white/5 p-4 sm:p-5 backdrop-blur-md space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-lime-400">
                  Instant Fare Estimator
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  Est. Distance: <b>{distanceKm} km</b>
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-1">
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

                <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-1">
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

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {quickEstimates.map((item) => (
                  <Link
                    key={item.id}
                    href="/customer"
                    className="rounded-xl border border-white/10 bg-white/10 p-2.5 text-left hover:border-lime-400/60 hover:bg-white/15 transition"
                  >
                    <p className="text-[11px] font-bold text-slate-200">{item.name}</p>
                    <p className="mt-0.5 text-sm font-black text-lime-400">₹{item.fare}</p>
                    <p className="text-[10px] text-slate-400">{item.etaMin} min away</p>
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link href="/customer" className="flex-1 sm:flex-none">
                  <Button className="w-full sm:w-auto h-11 rounded-xl bg-lime-400 px-6 text-xs font-black text-slate-950 hover:bg-lime-300">
                    Book Ride in Customer App <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/vendor">
                  <Button
                    variant="outline"
                    className="h-11 rounded-xl border-white/20 bg-white/5 px-5 text-xs font-bold text-white hover:bg-white/10"
                  >
                    Attach Fleet / Vendor App
                  </Button>
                </Link>
              </div>
            </Card>
          </div>

          {/* Right: Interactive 3-in-1 App Showcase Phone Mockup */}
          <div className="lg:col-span-5 flex flex-col items-center">
            {/* App Selector Pills */}
            <div className="mb-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 p-1">
              {(
                [
                  { id: "customer", label: "Customer App" },
                  { id: "driver", label: "Driver App" },
                  { id: "vendor", label: "Vendor App" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPreviewApp(tab.id)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                    previewApp === tab.id
                      ? "bg-lime-400 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="w-full max-w-[340px] rounded-[2.6rem] border-[7px] border-slate-800 bg-white text-slate-900 shadow-[0_24px_80px_rgba(0,0,0,0.55)] overflow-hidden">
              <div className="bg-slate-950 p-4 text-white flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-lime-400">
                    {previewApp === "customer"
                      ? "Rider PWA"
                      : previewApp === "driver"
                      ? "Captain App"
                      : "Fleet Vendor"}
                  </p>
                  <h3 className="text-base font-black">
                    {previewApp === "customer"
                      ? "OlaMove Rider"
                      : previewApp === "driver"
                      ? "OlaMove Partner"
                      : "OlaMove Fleet"}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold">
                  <Smartphone className="h-3 w-3 text-lime-400" /> Mobile / Web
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
                    <div className="rounded-xl bg-lime-50 p-2.5 border border-slate-950">
                      <p>🚕 Mini</p>
                      <p className="text-slate-950 font-black mt-0.5">₹199</p>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                      <p>🚙 Prime</p>
                      <p className="text-slate-950 font-black mt-0.5">₹289</p>
                    </div>
                  </div>
                  <Link href="/customer" className="block">
                    <Button className="w-full bg-slate-950 text-lime-400 font-extrabold text-xs">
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
                    <Button className="w-full bg-sky-600 text-white hover:bg-sky-700 font-extrabold text-xs">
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
                    <Button className="w-full bg-amber-400 text-slate-950 hover:bg-amber-300 font-extrabold text-xs">
                      Open Vendor App UI <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="border-b border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:grid-cols-4 sm:px-6">
          {[
            { value: "250K+", label: "Daily Rides Completed" },
            { value: "45+", label: "Cities Across India" },
            { value: "4.9 ★", label: "Average Captain Rating" },
            { value: "< 3 min", label: "Average City Pickup ETA" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl sm:text-3xl font-black text-slate-950">{stat.value}</p>
              <p className="mt-1 text-xs font-semibold text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services / Ride Verticals */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <Badge tone="green">EVERY RIDE YOU NEED</Badge>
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
              <Card
                key={svc.title}
                className="p-5 flex flex-col justify-between gap-4 hover:border-slate-950/30 hover:shadow-md transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-100 text-slate-950">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge tone="neutral">{svc.tag}</Badge>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-950">{svc.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{svc.desc}</p>
                </div>
                <Link
                  href="/customer"
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-950 hover:text-lime-700"
                >
                  Book Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 3 Dedicated Apps Section (Mobile-First + Web View) */}
      <section id="apps" className="bg-slate-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-lime-400">
                <Smartphone className="h-3.5 w-3.5" />
                <span>MOBILE-FIRST ON PHONE · INSTANT SWITCH TO WEB VIEW</span>
              </div>
              <h2 className="text-3xl font-black tracking-tight">
                Three Purpose-Built Apps. One Seamless Experience.
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Monitor className="h-4 w-4 text-lime-400" />
              <span>Every app supports 1-tap Mobile / Web View toggle</span>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Customer Rider App",
                href: "/customer",
                icon: Car,
                accent: "bg-lime-400 text-slate-950",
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
                accent: "bg-sky-400 text-slate-950",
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
                accent: "bg-amber-400 text-slate-950",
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
                <Card
                  key={app.title}
                  className="border-white/10 bg-white/5 p-6 text-white flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${app.accent}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-black">{app.title}</h3>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {app.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-lime-400 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link href={app.href}>
                    <Button className={`w-full font-extrabold text-xs ${app.accent} hover:opacity-90`}>
                      {app.cta} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Safety Section */}
      <section id="safety" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Card className="bg-lime-50 border-lime-200 p-6 sm:p-10 grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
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
              <Button className="w-full bg-slate-950 text-lime-400 font-extrabold text-xs">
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
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Car className="h-4 w-4 text-lime-600" />
            <span>OlaMove Mobility</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <Link href="/customer" className="hover:text-slate-950">Customer App</Link>
            <Link href="/driver" className="hover:text-slate-950">Driver App</Link>
            <Link href="/vendor" className="hover:text-slate-950">Vendor App</Link>
            <Link href="/login" className="hover:text-slate-950">Sign In</Link>
          </div>
          <p>© {new Date().getFullYear()} OlaMove Cabs. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
