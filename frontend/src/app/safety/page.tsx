"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  KeyRound,
  MapPin,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Button, Card } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

const PILLARS = [
  {
    icon: KeyRound,
    title: "4-Digit Start & End OTP",
    desc: "No trip can begin until the captain enters your unique 4-digit OTP, preventing wrong-cab pickups.",
  },
  {
    icon: MapPin,
    title: "Live GPS Trip Sharing",
    desc: "Share your real-time GPS route, cab number, and captain details with trusted contacts in 1 tap.",
  },
  {
    icon: FileCheck2,
    title: "100% KYC Verified Captains",
    desc: "Every driver & vehicle passes DL, RC, commercial passenger insurance, and police verification.",
  },
  {
    icon: ShieldAlert,
    title: "24x7 SOS Response Team",
    desc: "In-app SOS button alerts emergency contacts and connects to our rapid safety desk instantly.",
  },
];

export default function SafetyPage() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-emerald-700 shadow-2xs">
            <ShieldCheck className="h-4 w-4" /> SAFETY FIRST, EVERY MILE
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Verified Captains, OTP Lock &amp; 24x7 SOS
          </h1>
          <p className="max-w-2xl text-sm text-slate-700">
            Built with multi-layered safety controls for riders, captains, and fleet operators
            across every city and highway trip.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.title} className="p-5 space-y-3 shadow-sm">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: accent, color: textOnAccent }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-black text-slate-950">{p.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
              </Card>
            );
          })}
        </div>

        <Card
          className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          style={{ backgroundColor: softBg, borderColor: accent }}
        >
          <div className="space-y-2">
            <h3 className="text-xl font-black text-slate-950">
              24x7 Safety Helpline: 1800-102-RIDE
            </h3>
            <p className="text-xs text-slate-700 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Active across all 45+ cities · Instant GPS dispatch escalation
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/customer">
              <Button
                className="font-extrabold text-xs"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                Book a Safe Ride <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <span className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">
              <PhoneCall className="h-4 w-4 text-emerald-600" /> +91 1800 102 7433
            </span>
          </div>
        </Card>
      </section>

      <PremiumFooter />
    </div>
  );
}
