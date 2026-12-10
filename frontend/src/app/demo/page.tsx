"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

export default function DemoPage() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    company: "MetroCab Mobility Pvt Ltd",
    name: "Rahul Sharma",
    email: "rahul@metrocab.in",
    phone: "+91 98450 22334",
    fleetSize: "50 - 200 Cabs",
    city: "Bengaluru",
  });

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 space-y-6">
        <div className="space-y-2 text-center">
          <Badge tone="green">7-DAY FREE TRIAL · AUTO-FILLED DEMO</Badge>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Book a Live Ola OS Platform Demo
          </h1>
          <p className="text-sm text-slate-600">
            Preview Customer, Driver, and Vendor apps tailored to your cab fleet in 15 minutes.
          </p>
        </div>

        <Card className="p-6 sm:p-8 shadow-lg" style={{ borderColor: accent }}>
          {submitted ? (
            <div className="text-center space-y-4 py-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="text-xl font-black text-slate-950">
                Demo Confirmed for {form.company}!
              </h2>
              <p className="text-xs text-slate-600">
                Calendar invite sent to <b>{form.email}</b> · City: {form.city} ({form.fleetSize})
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <Link href="/customer">
                  <Button
                    style={{ backgroundColor: accent, color: textOnAccent }}
                    className="font-extrabold text-xs"
                  >
                    Try Customer App <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
                <Link href="/vendor">
                  <Button variant="outline" className="text-xs font-extrabold">
                    Try Vendor Portal
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-bold"
                style={{ backgroundColor: softBg }}
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Sample Fleet Details Auto-Filled
                </span>
                <span>Edit anytime</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Company / Fleet Name"
                />
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full Name"
                />
                <Input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Work Email"
                />
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Phone Number"
                />
                <Select
                  value={form.fleetSize}
                  onChange={(e) => setForm({ ...form, fleetSize: e.target.value })}
                >
                  <option>10 - 50 Cabs</option>
                  <option>50 - 200 Cabs</option>
                  <option>200+ Cabs</option>
                </Select>
                <Input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Primary City"
                />
              </div>

              <Button
                onClick={() => setSubmitted(true)}
                className="w-full h-12 font-extrabold text-sm"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                Confirm Live Demo <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </Card>
      </section>

      <PremiumFooter />
    </div>
  );
}
