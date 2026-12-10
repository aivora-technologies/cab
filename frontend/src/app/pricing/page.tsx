"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

const PLANS = [
  {
    name: "CRM Core",
    monthly: "₹4,999",
    yearly: "₹3,999",
    desc: "Centralized cab dispatch, driver/vendor tracking & GST invoicing.",
    features: [
      "Up to 25 Active Cabs & Drivers",
      "Customer & Driver Mobile PWA",
      "4-Digit OTP Ride Verification",
      "Automated Duty-to-Invoice Billing",
    ],
  },
  {
    name: "CRM + Branded Website",
    monthly: "₹14,999",
    yearly: "₹11,999",
    popular: true,
    desc: "Complete cab business suite with SEO website, vendor portal & outstation.",
    features: [
      "Up to 200 Active Cabs & 5 Cities",
      "SEO-Friendly Cab Booking Website CMS",
      "Vendor Bidding & 25% Commission Splits",
      "Outstation, Oneway, Rentals & Sightseeing",
    ],
  },
  {
    name: "Enterprise + API Access",
    monthly: "₹39,999",
    yearly: "₹31,999",
    desc: "Unlimited fleet scale, corporate portals, WhatsApp/IVR sync & custom domain.",
    features: [
      "Unlimited Cabs, Drivers & Cities",
      "Corporate Transport & GST Portals",
      "WhatsApp, Phone/IVR & Kiosk Sync",
      "Full REST + SignalR API & Custom Domain",
    ],
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 text-center space-y-4">
          <Badge tone="green">7-DAY FREE TRIAL · NO CREDIT CARD REQUIRED</Badge>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Simple Plans That Scale With Your Cab Fleet
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-slate-700">
            Start with a 7-day free trial, cancel anytime, and switch between Monthly or Yearly
            billing as your fleet grows.
          </p>

          <div className="inline-flex rounded-full border border-slate-200 bg-white p-1.5 shadow-xs text-xs font-extrabold">
            <button
              onClick={() => setBilling("monthly")}
              className="rounded-full px-4 py-1.5 transition cursor-pointer"
              style={
                billing === "monthly"
                  ? { backgroundColor: accent, color: textOnAccent }
                  : { color: "#475569" }
              }
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBilling("yearly")}
              className="rounded-full px-4 py-1.5 transition cursor-pointer"
              style={
                billing === "yearly"
                  ? { backgroundColor: accent, color: textOnAccent }
                  : { color: "#475569" }
              }
            >
              Yearly Billing (Save 20%)
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              className={`p-6 flex flex-col justify-between gap-6 ${
                plan.popular ? "shadow-xl ring-2" : "shadow-sm"
              }`}
              style={
                plan.popular
                  ? { backgroundColor: softBg, borderColor: accent }
                  : undefined
              }
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-black text-slate-950">{plan.name}</h2>
                  {plan.popular && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold"
                      style={{ backgroundColor: accent, color: textOnAccent }}
                    >
                      <Sparkles className="h-3 w-3" /> POPULAR
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-4xl font-black text-slate-950">
                    {billing === "monthly" ? plan.monthly : plan.yearly}
                  </span>
                  <span className="text-xs font-semibold text-slate-500"> / month</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{plan.desc}</p>

                <ul className="space-y-2.5 border-t border-slate-200/70 pt-4 text-xs font-semibold text-slate-800">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link href="/demo">
                <Button
                  className="w-full font-extrabold text-xs"
                  style={{ backgroundColor: accent, color: textOnAccent }}
                >
                  Start 7-Day Free Trial <ArrowRight className="h-4 w-4" />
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
