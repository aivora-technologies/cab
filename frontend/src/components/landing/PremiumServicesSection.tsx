"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bike,
  Building2,
  Car,
  CheckCircle2,
  Navigation,
  Plane,
  Sparkles,
  Timer,
  Compass,
  Route,
} from "lucide-react";
import { useThemeStore } from "@/lib/theme-store";

interface ServiceItem {
  id: string;
  group: "daily" | "travel" | "business";
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  tag: string;
  perks: [string, string];
}

const SERVICES: ServiceItem[] = [
  {
    id: "daily",
    group: "daily",
    icon: Car,
    title: "Daily City Cabs",
    desc: "AC Mini, Prime Sedan & 6-Seater Prime SUVs with verified captains and transparent upfront fares.",
    tag: "From ₹55",
    perks: ["2–4 min pickup", "Upfront fixed fare"],
  },
  {
    id: "express",
    group: "daily",
    icon: Bike,
    title: "Auto & Bike Express",
    desc: "Beat peak traffic with doorstep autos and rapid bike taxis at pocket-friendly rates.",
    tag: "From ₹20",
    perks: ["No haggling", "Fastest in traffic"],
  },
  {
    id: "airport",
    group: "travel",
    icon: Plane,
    title: "Airport Transfers",
    desc: "Zero-surge flat airport drops and pickups with real-time flight delay tracking.",
    tag: "Zero Surge",
    perks: ["Flight-sync pickup", "Dedicated T1/T2 bay"],
  },
  {
    id: "rentals",
    group: "business",
    icon: Timer,
    title: "Hourly Rentals",
    desc: "Keep one cab and driver for 2, 4, or 8 hours for errands, meetings, and multi-stop days.",
    tag: "Multi-Stop",
    perks: ["Flexible packages", "Unlimited stops"],
  },
  {
    id: "outstation",
    group: "travel",
    icon: Navigation,
    title: "Outstation Intercity",
    desc: "Comfortable multi-city and round-trip highway cabs with 24x7 roadside support.",
    tag: "₹15/km",
    perks: ["Multi-city routes", "24x7 highway SOS"],
  },
  {
    id: "oneway",
    group: "travel",
    icon: Route,
    title: "Oneway Drops",
    desc: "Pay only for one-way distance on popular intercity corridors with zero return fare.",
    tag: "Save 40%",
    perks: ["Point-to-point", "No return fee"],
  },
  {
    id: "tours",
    group: "daily",
    icon: Compass,
    title: "City Tours & Sightseeing",
    desc: "Curated local sightseeing itineraries and full-day tourist cab packages.",
    tag: "Packages",
    perks: ["Local itineraries", "Verified guides"],
  },
  {
    id: "corporate",
    group: "business",
    icon: Building2,
    title: "Corporate Rentals",
    desc: "Centralized GST invoicing, employee transport rosters, and priority executive fleet.",
    tag: "Enterprise",
    perks: ["Auto GST invoices", "Priority dispatch"],
  },
];

const FILTERS = [
  { id: "all", label: "All Rides" },
  { id: "daily", label: "Daily & Express" },
  { id: "travel", label: "Airport & Outstation" },
  { id: "business", label: "Rentals & Corporate" },
] as const;

export function PremiumServicesSection() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  const visible =
    filter === "all" ? SERVICES : SERVICES.filter((s) => s.group === filter);

  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4 }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-5"
      >
        <div className="max-w-2xl space-y-2.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold"
            style={{ backgroundColor: softBg, color: "#111827" }}
          >
            <Sparkles className="h-3.5 w-3.5" /> EVERY RIDE YOU NEED
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            One Platform. Every Way to Move.
          </h2>
          <p className="text-sm text-slate-600">
            Whether it&apos;s a quick 10-minute auto hop, an airport transfer, or an outstation
            weekend getaway—we have a cab ready around the corner.
          </p>
        </div>

        {/* Interactive Filter Pills */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1.5">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className="rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer"
                style={
                  active
                    ? { backgroundColor: accent, color: textOnAccent }
                    : { color: "#475569" }
                }
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((svc, idx) => {
          const Icon = svc.icon;
          return (
            <motion.div
              key={svc.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              whileHover={{ y: -6, scale: 1.015 }}
              className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 flex flex-col justify-between gap-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] hover:shadow-[0_22px_50px_rgba(15,23,42,0.11)] transition-shadow"
            >
              {/* Animated Top Accent Bar */}
              <div
                className="absolute inset-x-0 top-0 h-1 transition-all duration-300 group-hover:h-2"
                style={{ backgroundColor: accent }}
              />

              {/* Hover Corner Glow */}
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-65"
                style={{ backgroundColor: accent }}
              />

              <div className="relative space-y-3.5">
                <div className="flex items-center justify-between">
                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.08 }}
                    className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs"
                    style={{ backgroundColor: accent, color: textOnAccent }}
                  >
                    <Icon className="h-5.5 w-5.5" />
                  </motion.div>

                  <span
                    className="rounded-full px-3 py-1 text-[11px] font-extrabold"
                    style={{ backgroundColor: softBg, color: "#111827" }}
                  >
                    {svc.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-950">{svc.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{svc.desc}</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {svc.perks.map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200/70 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      {perk}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                href="/customer"
                className="relative inline-flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition group-hover:border-transparent"
              >
                <span>Book {svc.title.split(" ")[0]} Now</span>
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-1"
                  style={{ backgroundColor: accent, color: textOnAccent }}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
