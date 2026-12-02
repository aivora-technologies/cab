"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Check,
  Car,
  Smartphone,
  ShieldCheck,
  Radio,
  Palette,
  Layers,
  Globe,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { Badge, Button, Card } from "@/components/ui/primitives";
import type { SubscriptionPlan } from "@/types/api";

const FALLBACK_PLANS: SubscriptionPlan[] = [
  {
    id: "starter",
    name: "Starter Fleet",
    tier: "Starter",
    description: "Launch a local taxi operation in days with mobile PWA rider & driver apps.",
    monthlyPrice: 79,
    annualPrice: 790,
    maxDrivers: 25,
    maxVehicles: 25,
    maxCities: 1,
    platformCommissionPercent: 12,
    whiteLabelEnabled: true,
    customDomainEnabled: false,
    corporatePortalEnabled: false,
    apiAccessEnabled: false,
    features: [
      "Branded Passenger & Driver PWA",
      "Up to 25 Active Drivers",
      "Live Map Dispatch & OTP Ride Start",
      "Cash, Card & UPI Recording",
    ],
  },
  {
    id: "growth",
    name: "Growth Mobility",
    tier: "Growth",
    description: "Multi-city ride-hailing, fleet owner portals, surge zones, and corporate billing.",
    monthlyPrice: 249,
    annualPrice: 2490,
    maxDrivers: 200,
    maxVehicles: 250,
    maxCities: 5,
    platformCommissionPercent: 8,
    whiteLabelEnabled: true,
    customDomainEnabled: true,
    corporatePortalEnabled: true,
    apiAccessEnabled: true,
    features: [
      "Everything in Starter + Custom Domain",
      "Up to 200 Drivers & 5 Cities",
      "Fleet Owner Commission Splits",
      "Outstation, Hourly & Scheduled Rides",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise Cloud",
    tier: "Enterprise",
    description: "Unlimited vehicles, dedicated SLA, custom payment gateways, and full API access.",
    monthlyPrice: 699,
    annualPrice: 6990,
    maxDrivers: 5000,
    maxVehicles: 5000,
    maxCities: 100,
    platformCommissionPercent: 4,
    whiteLabelEnabled: true,
    customDomainEnabled: true,
    corporatePortalEnabled: true,
    apiAccessEnabled: true,
    features: [
      "Unlimited Drivers, Vehicles & Cities",
      "Bike & Auto-Rickshaw Verticals",
      "4% Platform Take Rate",
      "Dedicated Dispatch & Audit Logs",
    ],
  },
];

export default function LandingPage() {
  const tenant = useSessionStore((s) => s.tenant);
  const setTenantSlug = useSessionStore((s) => s.setTenantSlug);

  const { data: plans = FALLBACK_PLANS } = useQuery({
    queryKey: ["public-saas-plans"],
    queryFn: () => apiFetch<SubscriptionPlan[]>("/api/saas/plans"),
  });

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 font-extrabold">
              <Car className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight">RideCloud</span>
              <span className="ml-2 hidden rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-300 sm:inline">
                WHITE-LABEL SAAS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              Sign In / Demo
            </Link>
            <Link href="/onboard">
              <Button variant="secondary" size="sm">
                Launch Your Brand <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 md:pt-20 md:pb-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Complete Uber / Ola SaaS · Next.js PWA + ASP.NET Core + SQL Server</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
              Launch Your Own{" "}
              <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                White-Label Ride-Hailing
              </span>{" "}
              Business in Minutes.
            </h1>

            <p className="max-w-xl text-base text-slate-300 sm:text-lg">
              Built for taxi operators, fleet owners, travel agencies, and mobility startups.
              Isolated multi-tenant operations, native-feel mobile PWA apps, live SignalR
              dispatch, and flexible pricing verticals.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/onboard">
                <Button variant="secondary" size="lg">
                  Start Free 14-Day Trial <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/20 bg-white/5 text-white hover:bg-white/10"
                >
                  Explore Live Multi-Role Demo
                </Button>
              </Link>
            </div>

            {/* Live Tenant Theme Switcher Showcase */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Preview Live White-Label Tenant Workspaces
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTenantSlug("velox")}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    tenant?.slug === "velox"
                      ? "border-blue-400 bg-blue-600/20 text-white"
                      : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  🔵 Velox Urban Mobility (SF · All 9 Verticals)
                </button>
                <button
                  onClick={() => setTenantSlug("aurum")}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    tenant?.slug === "aurum"
                      ? "border-amber-400 bg-amber-500/20 text-white"
                      : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  🟡 Aurum Executive Cabs (NYC · Luxury)
                </button>
              </div>
            </div>
          </div>

          {/* Mobile App Showcase Mockup */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[330px] rounded-[2.5rem] border-[6px] border-slate-800 bg-white text-slate-900 shadow-2xl overflow-hidden">
              <div
                className="p-4 text-white"
                style={{ backgroundColor: tenant?.brandPrimaryColor || "#0F172A" }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                    {tenant?.slug || "velox"}.ridecloud.io
                  </span>
                  <Badge tone="green">LIVE PWA</Badge>
                </div>
                <h3 className="mt-2 text-lg font-extrabold">
                  {tenant?.appDisplayName || "Velox Ride"}
                </h3>
                <p className="text-xs opacity-80">
                  {tenant?.tagline || "City, Airport, Bike & Outstation rides"}
                </p>
              </div>

              <div className="p-4 space-y-3 bg-slate-50">
                <div className="rounded-2xl bg-white p-3 shadow-xs border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">Where to?</span>
                    <span className="text-emerald-600 font-semibold">3 drivers nearby</span>
                  </div>
                  <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-600">
                    Union Square → SFO Airport (21 km)
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                  <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                    <p>🚗 Sedan</p>
                    <p className="text-blue-600 font-bold mt-0.5">$36.40</p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                    <p>🚙 Airport</p>
                    <p className="text-blue-600 font-bold mt-0.5">$54.20</p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                    <p>🏍️ Moto</p>
                    <p className="text-blue-600 font-bold mt-0.5">$14.80</p>
                  </div>
                </div>

                <Link href="/login" className="block">
                  <Button
                    variant="secondary"
                    className="w-full"
                    style={{ backgroundColor: tenant?.brandSecondaryColor || "#2563EB" }}
                  >
                    Open Live Rider & Driver App
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Pillars */}
      <section className="border-t border-white/10 bg-slate-900/50 py-14">
        <div className="mx-auto max-w-6xl px-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Smartphone,
              title: "Mobile-First PWA + Web Switcher",
              desc: "Bottom nav, bottom sheets, safe-area support, plus 1-tap switch to desktop Web Mode.",
            },
            {
              icon: Palette,
              title: "True White-Label Tenants",
              desc: "Isolated SQL Server tenant scoping, custom brand colors, domains, and ride categories.",
            },
            {
              icon: Radio,
              title: "Real-Time SignalR Dispatch",
              desc: "Auto-matching + manual dispatcher board, live GPS markers, and 4-digit OTP ride start.",
            },
            {
              icon: Layers,
              title: "Every Mobility Vertical",
              desc: "City, Airport, Outstation, Hourly Rentals, Scheduled, Corporate, Premium, Bike & Auto.",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-white/10 bg-slate-900 p-5 space-y-2"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-sm">{feat.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SaaS Subscription Plans */}
      <section className="mx-auto max-w-6xl px-4 py-16 space-y-8">
        <div className="text-center space-y-2">
          <Badge tone="blue">SAAS MONETIZATION</Badge>
          <h2 className="text-3xl font-extrabold">Simple Plans That Scale With Your Fleet</h2>
          <p className="text-sm text-slate-400">
            Purchase a plan, configure your brand, onboard drivers, and start taking bookings today.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((plan, idx) => (
            <Card
              key={plan.id}
              className={`p-6 flex flex-col justify-between bg-slate-900 text-white border ${
                idx === 1 ? "border-blue-500 ring-2 ring-blue-500/30" : "border-white/10"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  {idx === 1 && <Badge tone="blue">Most Popular</Badge>}
                </div>
                <div>
                  <span className="text-4xl font-extrabold">${plan.monthlyPrice}</span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>
                <p className="text-xs text-slate-300">{plan.description}</p>
                <ul className="space-y-2 pt-2 text-xs text-slate-200">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link href={`/onboard?planId=${plan.id}`} className="mt-6 block">
                <Button
                  variant={idx === 1 ? "secondary" : "outline"}
                  className={`w-full ${
                    idx !== 1 ? "border-white/20 bg-white/5 text-white hover:bg-white/10" : ""
                  }`}
                >
                  Choose {plan.name}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-500">
        <div className="flex items-center justify-center gap-4">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Clean Architecture .NET 10
          </span>
          <span className="flex items-center gap-1">
            <Globe className="h-3.5 w-3.5 text-blue-400" /> Cloud-Agnostic Docker Ready
          </span>
        </div>
      </footer>
    </div>
  );
}
