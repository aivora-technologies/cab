"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Code2, FileText, Sparkles } from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Button, Card } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

const GUIDES = [
  {
    icon: BookOpen,
    tag: "48-HR LAUNCH",
    title: "City Launch Playbook",
    desc: "Step-by-step blueprint to launch city cabs, autos & airport transfers in 48 hours.",
    steps: [
      "Configure city geofence, INR/USD currency & base/km tariffs",
      "Onboard initial 15–25 captains & vehicles via Vendor App",
      "Enable zero-surge Airport Terminal & IT corridor zones",
      "Activate RIDE50 promo & monitor live dispatch SLAs",
    ],
    href: "/demo",
    cta: "Start City Onboarding",
  },
  {
    icon: FileText,
    tag: "COMPLIANCE KIT",
    title: "Driver & Vendor KYC Kit",
    desc: "Complete verification checklist for commercial licenses, vehicle RC & permits.",
    steps: [
      "Commercial Driving License (LMV-TR / State Badge)",
      "Vehicle Registration (RC) + Fitness Certificate + PUC",
      "Commercial Passenger Insurance & Tourist Permit",
      "Bank & UPI ID verification for instant IMPS payouts",
    ],
    href: "/driver",
    cta: "View Captain Compliance UI",
  },
  {
    icon: Code2,
    tag: "DEVELOPER DOCS",
    title: "REST & SignalR API Guide",
    desc: "Integrate custom payment gateways, SMS OTP providers & fleet telematics.",
    steps: [
      "POST /api/rides/quotes — Multi-tier fare & ETA quotes",
      "POST /api/rides — Create booking & 4-digit Start OTP",
      "SignalR /hubs/dispatch — Sub-second GPS & ride status",
      "GET /api/vendor/settlements — Automated 25% fleet splits",
    ],
    href: "/modules",
    cta: "Open Interactive Sandbox",
  },
];

export default function ResourcesPage() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" /> OPERATOR PLAYBOOKS &amp; DOCS
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Resources to Launch &amp; Scale Your Fleet
          </h1>
          <p className="max-w-2xl text-sm text-slate-700">
            Practical launch playbooks, KYC checklists, and API integration guides built for
            modern cab operators and travel agencies.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {GUIDES.map((g) => {
            const Icon = g.icon;
            return (
              <Card key={g.title} className="p-6 flex flex-col justify-between gap-5 shadow-md">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: accent, color: textOnAccent }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className="rounded-full px-3 py-1 text-[10px] font-extrabold"
                      style={{ backgroundColor: softBg, color: "#111827" }}
                    >
                      {g.tag}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-950">{g.title}</h2>
                    <p className="mt-1 text-xs text-slate-600">{g.desc}</p>
                  </div>
                  <ul className="space-y-2 border-t border-slate-100 pt-3">
                    {g.steps.map((s) => (
                      <li key={s} className="flex items-start gap-2 text-xs font-semibold text-slate-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link href={g.href}>
                  <Button
                    className="w-full font-extrabold text-xs"
                    style={{ backgroundColor: accent, color: textOnAccent }}
                  >
                    {g.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      <PremiumFooter />
    </div>
  );
}
