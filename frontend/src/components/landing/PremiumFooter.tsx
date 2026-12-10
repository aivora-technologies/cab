"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUp,
  Car,
  ChevronRight,
  HelpCircle,
  LogIn,
  MapPin,
  Phone,
  Radio,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Zap,
} from "lucide-react";
import { useThemeStore } from "@/lib/theme-store";

export function PremiumFooter() {
  const accent = useThemeStore((s) => s.accent);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-slate-950 text-slate-300">
      {/* Subtle Top Accent Glow */}
      <div
        className="h-1 w-full"
        style={{ backgroundColor: accent }}
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand, Bio, Location & Trust Badges */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: -6, scale: 1.05 }}
                className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-md"
                style={{ backgroundColor: accent, color: textOnAccent }}
              >
                <Car className="h-5.5 w-5.5" />
              </motion.div>
              <div>
                <h3 className="text-lg font-black tracking-tight text-white">Ola OS</h3>
                <p
                  className="text-[10px] font-extrabold uppercase tracking-widest"
                  style={{ color: accent }}
                >
                  ENTERPRISE MOBILITY SUITE V2.6
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-400">
              India&apos;s leading cloud-native cab dispatch, automated fare billing, and
              multi-tenant fleet management platform engineered for city taxis, airport
              transfers, and mobility operators.
            </p>

            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2 text-slate-300">
                <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                <span>Indiranagar 100 Feet Rd, Bengaluru, Karnataka</span>
              </p>
              <p className="flex items-center gap-2 text-emerald-400 font-semibold">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>+91 1800 102 7433 · support@olaos.in</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200">
                <span className="text-[10px] font-black text-slate-400">IN</span>
                Made for India&apos;s Top Fleets
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-emerald-400">
                <Zap className="h-3.5 w-3.5" style={{ color: accent }} />
                24x7 GPS &amp; GST Compliant
              </span>
            </div>
          </div>

          {/* Column 2: CORE MODULES */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-white">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
              CORE MODULES
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: "Live GPS Dispatch", href: "/modules" },
                { label: "Dynamic Fare & Surge", href: "/services" },
                { label: "4-Digit OTP Ride Start", href: "/safety" },
                { label: "Driver Streak & Incentives", href: "/driver" },
                { label: "Vendor Commission Splits", href: "/vendor" },
                { label: "Pricing & 7-Day Free Trial", href: "/pricing" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-slate-500 group-hover:translate-x-0.5 transition" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: RIDE VERTICALS */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-white">
              <span className="h-2 w-2 rounded-full bg-violet-400" />
              7 LIVE VERTICALS
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { emoji: "🚕", label: "Daily City Cabs", isNew: false },
                { emoji: "🛺", label: "Auto & Bike Express", isNew: false },
                { emoji: "✈️", label: "Airport Zero-Surge", isNew: true },
                { emoji: "⏱️", label: "Hourly Rentals (4h/8h)", isNew: false },
                { emoji: "🛣️", label: "Outstation Intercity", isNew: true },
                { emoji: "🏢", label: "Corporate Travel", isNew: false },
                { emoji: "⚡", label: "EV Green Fleet", isNew: true },
              ].map((v) => (
                <li key={v.label}>
                  <Link
                    href="/customer"
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition"
                  >
                    <span>{v.emoji}</span>
                    <span>{v.label}</span>
                    {v.isNew && (
                      <span
                        className="rounded px-1.5 py-0.5 text-[9px] font-black uppercase"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        NEW
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: PLATFORM PORTALS */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-white">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              PLATFORM PORTALS
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { icon: Smartphone, label: "Customer Rider App", href: "/customer" },
                { icon: UserCheck, label: "Driver Captain App", href: "/driver" },
                { icon: ShieldCheck, label: "Vendor & Fleet App", href: "/vendor" },
                { icon: Radio, label: "Live Dispatch Console", href: "/app" },
                { icon: LogIn, label: "Account Sign In", href: "/login" },
                { icon: HelpCircle, label: "24x7 Safety & Help", href: "/safety" },
                { icon: ShieldCheck, label: "Operator Playbooks", href: "/resources" },
              ].map((p) => {
                const Icon = p.icon;
                return (
                  <li key={p.label}>
                    <Link
                      href={p.href}
                      className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition"
                    >
                      <Icon className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                      <span>{p.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Back to Top Bar */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Ola OS Mobility Private Limited. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-5">
            <Link href="/safety" className="hover:text-white transition">Safety &amp; Privacy</Link>
            <Link href="/services" className="hover:text-white transition">Ride Services</Link>
            <Link href="/pricing" className="hover:text-white transition">Pricing</Link>
            <Link href="/resources" className="hover:text-white transition">Resources</Link>
            <Link href="/demo" className="hover:text-white transition">Book Demo</Link>
          </div>

          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10 transition cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" style={{ color: accent }} />
            Back to Top
          </button>
        </div>
      </div>
    </footer>
  );
}
