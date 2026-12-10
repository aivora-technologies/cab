"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { CabNavbarAndPanels } from "@/components/landing/CabNavbarAndPanels";
import { PremiumAppsSection } from "@/components/landing/PremiumAppsSection";
import { PremiumFooter } from "@/components/landing/PremiumFooter";
import { useThemeStore } from "@/lib/theme-store";

export default function ProductsPage() {
  const softBg = useThemeStore((s) => s.softBg);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CabNavbarAndPanels />

      <section className="border-b border-slate-200/80 py-14" style={{ backgroundColor: softBg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" /> OLA OS PRODUCT SUITE
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Dedicated Apps for Riders, Captains &amp; Fleet Vendors
          </h1>
          <p className="max-w-2xl text-sm text-slate-700">
            Every product is mobile-first on phones with a 1-tap switch to desktop Web View.
          </p>
        </div>
      </section>

      <PremiumAppsSection />
      <PremiumFooter />
    </div>
  );
}
