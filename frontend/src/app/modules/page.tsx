"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumAppsSection } from "@/components/landing/PremiumAppsSection";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Button, Card } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

const MODULES = [
  {
    id: "dispatch",
    icon: MapPin,
    tag: "CHANNEL SYNC",
    title: "Multi-Channel Dispatch & Live GPS",
    desc: "Centralize bookings from Customer Apps, Web CMS, Kiosks, WhatsApp, and Phone/IVR with automated driver allotment and vendor bidding.",
    bullets: [
      "Real-time SignalR GPS tracking & shift monitoring",
      "Auto-match + manual dispatcher override",
      "Outsource overflow rides to partner vendors",
    ],
    href: "/customer",
    cta: "Test Live GPS Map",
  },
  {
    id: "billing",
    icon: Calculator,
    tag: "BILLING ENGINE",
    title: "Configurable Fare & GST Billing",
    desc: "Set company-wide pricing, distance & fare rounding rules, airport flat tariffs, and convert completed duties into GST invoices automatically.",
    bullets: [
      "Distance & fare rounding for clear customer quotes",
      "City, Airport, Outstation, Oneway & Sightseeing tariffs",
      "Automated receivables & corporate billing",
    ],
    href: "/vendor",
    cta: "View Vendor Billing",
  },
  {
    id: "otp",
    icon: ShieldCheck,
    tag: "TRIP SECURITY",
    title: "OTP-Secured Trips & KYC",
    desc: "Every ride is locked behind 4-digit OTP verification at start and completion, backed by verified DL, RC, insurance, and tourist permits.",
    bullets: [
      "4-digit OTP verification before trip start",
      "24x7 SOS emergency contact sharing",
      "Document expiry alerts for fleet compliance",
    ],
    href: "/driver",
    cta: "Try Driver OTP Flow",
  },
  {
    id: "payouts",
    icon: Wallet,
    tag: "SETTLEMENTS",
    title: "Vendor Network & Instant Payouts",
    desc: "Automate 25% vendor commission splits, agent payouts, daily driver streak bonuses, and instant IMPS bank transfers.",
    bullets: [
      "Open network trip bidding for partner fleets",
      "Per-trip driver ledger & streak bonus tracking",
      "Weekly automated vendor bank settlements",
    ],
    href: "/vendor",
    cta: "Open Vendor Portal",
  },
];

export default function ModulesPage() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);
  const [apiRes, setApiRes] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" /> CORE CRM &amp; DISPATCH MODULES
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Complete Cab Operations Engine
          </h1>
          <p className="max-w-2xl text-sm text-slate-700">
            Replace manual paper logs and disconnected spreadsheets with a unified dispatch,
            GPS tracking, OTP verification, and GST billing platform.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-10">
        <div className="grid gap-6 md:grid-cols-2">
          {MODULES.map((m, idx) => {
            const Icon = m.icon;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
              >
                <Card className="h-full p-6 flex flex-col justify-between gap-5 shadow-md hover:shadow-xl transition">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span
                        className="rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider"
                        style={{ backgroundColor: softBg, color: "#111827" }}
                      >
                        {m.tag}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-950">{m.title}</h2>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {m.desc}
                      </p>
                    </div>
                    <ul className="space-y-2 border-t border-slate-100 pt-3">
                      {m.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link href={m.href}>
                    <Button
                      className="w-full font-extrabold text-xs"
                      style={{ backgroundColor: accent, color: textOnAccent }}
                    >
                      {m.cta} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Live Fare API Mini Sandbox */}
        <Card className="p-6 bg-slate-950 text-white border-0 grid gap-6 lg:grid-cols-2 items-center">
          <div className="space-y-3">
            <span
              className="inline-flex rounded-full px-3 py-1 text-[10px] font-extrabold uppercase"
              style={{ backgroundColor: accent, color: textOnAccent }}
            >
              LIVE API SANDBOX
            </span>
            <h3 className="text-2xl font-black">Test Fare Quote &amp; Rounding Engine</h3>
            <p className="text-xs text-slate-300">
              Simulate a real-time multi-tier fare calculation request for Airport Transfers with
              promo validation.
            </p>
            <Button
              onClick={() =>
                setApiRes(
                  JSON.stringify(
                    {
                      status: 200,
                      distanceKm: 25.5,
                      roundedKm: 26,
                      options: [
                        { tier: "Auto", fare: 392, etaMin: 2 },
                        { tier: "Mini", fare: 463, etaMin: 3 },
                        { tier: "Prime Sedan", fare: 585, etaMin: 4 },
                      ],
                    },
                    null,
                    2
                  )
                )
              }
              style={{ backgroundColor: accent, color: textOnAccent }}
              className="font-extrabold text-xs"
            >
              <Play className="h-3.5 w-3.5" /> Run Quote API
            </Button>
          </div>
          <pre className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-emerald-400 font-mono overflow-x-auto">
            {apiRes || '// Click "Run Quote API" to preview JSON response...'}
          </pre>
        </Card>
      </section>

      <PremiumAppsSection />
      <PremiumFooter />
    </div>
  );
}
