"use client";

import React, { useState } from "react";
import { Play, Sparkles } from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Button, Card } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

const ENDPOINTS = [
  {
    id: "quotes",
    label: "Fare Quote",
    method: "POST /api/rides/quotes",
    payload: `{
  "pickup": "Indiranagar 100 Feet Rd",
  "dropoff": "BLR International Airport (T2)",
  "category": "Airport",
  "promoCode": "RIDE50"
}`,
    response: {
      status: 200,
      distanceKm: 25.5,
      roundedKm: 26,
      durationMin: 48,
      options: [
        { tier: "Auto", fare: 392, etaMin: 2 },
        { tier: "Mini", fare: 463, etaMin: 3 },
        { tier: "Prime Sedan", fare: 585, etaMin: 4 },
      ],
    },
  },
  {
    id: "book",
    label: "Book Ride",
    method: "POST /api/rides",
    payload: `{
  "tier": "Prime Sedan",
  "pickup": "Indiranagar",
  "dropoff": "MG Road",
  "paymentMethod": "UPI"
}`,
    response: {
      status: 201,
      bookingRef: "OLA-90241",
      startOtp: "4821",
      driver: { name: "Rajesh Kumar", plate: "KA 03 MN 4821", etaMin: 3 },
    },
  },
  {
    id: "vendor",
    label: "Vendor Split",
    method: "GET /api/vendor/settlements",
    payload: `{
  "vendorId": "VND-401",
  "period": "Today",
  "commissionPercent": 25
}`,
    response: {
      status: 200,
      grossFleetRevenue: 8890,
      vendorShare: 2223,
      activeDrivers: 3,
      payoutStatus: "Ready",
    },
  },
];

export default function ApiSandboxPage() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  const [selectedId, setSelectedId] = useState("quotes");
  const [output, setOutput] = useState<string | null>(null);

  const active = ENDPOINTS.find((e) => e.id === selectedId) ?? ENDPOINTS[0];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" /> DEVELOPER API SANDBOX
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Test Live Cab Dispatch &amp; Fare APIs
          </h1>
          <p className="max-w-2xl text-sm text-slate-700">
            Select an endpoint below and run simulated requests for fare quotes, ride booking,
            and vendor settlement splits.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          {ENDPOINTS.map((ep) => {
            const isSelected = ep.id === selectedId;
            return (
              <button
                key={ep.id}
                onClick={() => {
                  setSelectedId(ep.id);
                  setOutput(null);
                }}
                className="rounded-full px-4 py-2 text-xs font-extrabold border transition cursor-pointer"
                style={
                  isSelected
                    ? { backgroundColor: accent, color: textOnAccent, borderColor: accent }
                    : { backgroundColor: "#FFFFFF", color: "#334155", borderColor: "#E2E8F0" }
                }
              >
                {ep.label} ({ep.method.split(" ")[0]})
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5 bg-slate-950 text-slate-200 border-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: accent }}>
                {active.method}
              </span>
              <Button
                size="sm"
                onClick={() => setOutput(JSON.stringify(active.response, null, 2))}
                className="h-8 text-xs font-extrabold"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                <Play className="h-3.5 w-3.5" /> Run Test
              </Button>
            </div>
            <pre className="overflow-x-auto text-xs text-slate-300 font-mono">
              {active.payload}
            </pre>
          </Card>

          <Card className="p-5 bg-slate-50 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Live Sandbox Response
            </p>
            <pre className="overflow-x-auto text-xs text-emerald-700 font-mono">
              {output || '// Click "Run Test" to simulate live API response...'}
            </pre>
          </Card>
        </div>
      </section>

      <PremiumFooter />
    </div>
  );
}
