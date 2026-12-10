"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Car, Sparkles } from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumServicesSection } from "@/components/landing/PremiumServicesSection";
import { PremiumMediaGallery } from "@/components/landing/PremiumMediaGallery";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { Button } from "@/components/ui/primitives";
import { useThemeStore } from "@/lib/theme-store";

export default function ServicesPage() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5" /> OLA OS RIDE VERTICALS
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Every Cab &amp; Fleet Service Under One Roof
            </h1>
            <p className="text-sm text-slate-700">
              From 2-minute daily city cabs and auto-rickshaws to zero-surge airport drops,
              oneway intercity corridors, sightseeing tours, and corporate rentals.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/customer">
              <Button
                className="font-extrabold text-xs shadow-sm"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                <Car className="h-4 w-4" /> Open Customer App <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" className="bg-white text-xs font-extrabold">
                View Fleet Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <PremiumServicesSection />
      <PremiumMediaGallery />
      <PremiumFooter />
    </div>
  );
}
