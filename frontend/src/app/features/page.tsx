"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Button, Card } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

const FEATURES = [
  {
    tag: "UX & PWA",
    title: "Mobile-First + Web Switcher",
    desc: "Native bottom sheets on phones with a 1-tap toggle to full desktop Web View.",
    bullets: [
      "5-tab bottom navigation & safe-area PWA",
      "Interactive phone preview frame on desktop",
    ],
    href: "/customer",
  },
  {
    tag: "MOBILITY",
    title: "8 Cab Verticals Built-In",
    desc: "Launch every urban & intercity ride category from a single unified booking engine.",
    bullets: [
      "Daily AC Cabs, Auto, Bike Express & Sightseeing",
      "Hourly Rentals, Outstation, Oneway & Airport",
    ],
    href: "/services",
  },
  {
    tag: "GPS & ROUTING",
    title: "Real-Time GPS Map & Pinning",
    desc: "Live device geolocation connected to Leaflet maps with instant distance & ETA math.",
    bullets: [
      "1-tap Use My GPS & Sync Captain GPS",
      "Tap anywhere on map to pin drop-off",
    ],
    href: "/customer",
  },
  {
    tag: "SAFETY",
    title: "4-Digit OTP & 24x7 SOS",
    desc: "Strict trip-start verification and verified driver compliance across every ride.",
    bullets: [
      "Ride cannot start without matching 4-digit OTP",
      "DL, RC, Insurance & Tourist Permit badges",
    ],
    href: "/safety",
  },
  {
    tag: "PAYMENTS",
    title: "UPI, Wallet & Promo Engine",
    desc: "Flexible fare collection with instant top-ups, promo discounts, and digital receipts.",
    bullets: [
      "UPI, Ola OS Money, Card & Cash modes",
      "1-tap promos (RIDE50, AIRPORT150, BIKE20)",
    ],
    href: "/customer",
  },
  {
    tag: "FLEET OPS",
    title: "Driver Incentives & Vendor Splits",
    desc: "Automated captain streak bonuses, vendor bidding, and multi-cab settlements.",
    bullets: [
      "Daily streak progress & instant IMPS payout",
      "25% automated operator commission ledger",
    ],
    href: "/vendor",
  },
];

export default function FeaturesPage() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" /> PLATFORM FEATURES
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Built for High-Speed Cab &amp; Fleet Operations
          </h1>
          <p className="max-w-2xl text-sm text-slate-700">
            Explore all customer, driver, vendor, GPS, and payment features included in Ola OS.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-6 flex flex-col justify-between gap-4 shadow-sm hover:shadow-lg transition">
              <div className="space-y-3">
                <span
                  className="inline-flex rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider"
                  style={{ backgroundColor: softBg, color: "#111827" }}
                >
                  {f.tag}
                </span>
                <h2 className="text-lg font-black text-slate-950">{f.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
                <ul className="space-y-1.5 border-t border-slate-100 pt-3">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs font-semibold text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={f.href}>
                <Button
                  size="sm"
                  className="w-full font-extrabold text-xs"
                  style={{ backgroundColor: accent, color: textOnAccent }}
                >
                  Try Live <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <PremiumFooter />
    </div>
  );
}
