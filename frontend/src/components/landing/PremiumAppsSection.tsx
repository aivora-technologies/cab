"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Monitor,
  Smartphone,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

const APPS = [
  {
    id: "customer",
    title: "Customer Rider App",
    badge: "RIDER PWA",
    metricLabel: "Avg Pickup",
    metricValue: "2–3 min",
    subMetric: "6 Ride Verticals",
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
    id: "driver",
    title: "Driver Captain App",
    badge: "PARTNER APP",
    metricLabel: "Instant Payout",
    metricValue: "24x7 IMPS",
    subMetric: "Daily Streak Bonus",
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
    id: "vendor",
    title: "Vendor & Fleet App",
    badge: "FLEET PORTAL",
    metricLabel: "Operator Share",
    metricValue: "25% Split",
    subMetric: "Multi-Cab Tracking",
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
];

export function PremiumAppsSection() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <section
      id="apps"
      className="relative overflow-hidden border-y border-slate-200/80 py-16"
      style={{ backgroundColor: softBg }}
    >
      {/* Subtle Ambient Glows */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-white/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-slate-900 shadow-xs">
              <Smartphone className="h-3.5 w-3.5" />
              <span>MOBILE-FIRST ON PHONE · INSTANT SWITCH TO WEB VIEW</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              Three Purpose-Built Apps. One Seamless Experience.
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-slate-800 shadow-xs">
            <Monitor className="h-4 w-4 text-emerald-600" />
            <span>1-tap Mobile / Web View toggle inside every app</span>
          </div>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {APPS.map((app, idx) => {
            const Icon = app.icon;
            return (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -8, scale: 1.015 }}
                className="group relative overflow-hidden rounded-3xl border border-white bg-white p-6 flex flex-col justify-between gap-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)] hover:shadow-[0_26px_60px_rgba(15,23,42,0.14)] transition-shadow"
              >
                {/* Animated Top Accent Bar */}
                <div
                  className="absolute inset-x-0 top-0 h-1.5 transition-all duration-300 group-hover:h-2"
                  style={{ backgroundColor: accent }}
                />

                {/* Hover Corner Glow */}
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-60"
                  style={{ backgroundColor: accent }}
                />

                <div className="relative space-y-4">
                  <div className="flex items-center justify-between">
                    <motion.div
                      whileHover={{ rotate: -8, scale: 1.08 }}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs"
                      style={{ backgroundColor: accent, color: textOnAccent }}
                    >
                      <Icon className="h-6 w-6" />
                    </motion.div>

                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider"
                      style={{ backgroundColor: softBg, color: "#111827" }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {app.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-slate-950">{app.title}</h3>
                    {/* Mini Live KPI Bar */}
                    <div className="mt-2.5 flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-200/70 px-3.5 py-2 text-xs">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                          {app.metricLabel}
                        </p>
                        <p className="font-black text-slate-950">{app.metricValue}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 shadow-2xs">
                        <Sparkles className="h-3 w-3 text-amber-500" />
                        {app.subMetric}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-600">
                    {app.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span className="font-medium text-slate-700">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link href={app.href} className="relative block">
                  <Button
                    className="w-full h-11 rounded-2xl font-extrabold text-xs shadow-sm hover:opacity-95 transition"
                    style={{ backgroundColor: accent, color: textOnAccent }}
                  >
                    <span>{app.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
