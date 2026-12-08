"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Car, MapPin, Star, Zap } from "lucide-react";
import { useThemeStore } from "@/lib/theme-store";

interface StatCardConfig {
  id: string;
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sublabel: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STATS: StatCardConfig[] = [
  {
    id: "rides",
    target: 250,
    suffix: "K+",
    label: "Daily Rides Completed",
    sublabel: "Across City, Auto & Airport",
    badge: "+18% MoM",
    icon: Car,
  },
  {
    id: "cities",
    target: 45,
    suffix: "+",
    label: "Cities Across India",
    sublabel: "24x7 Active Dispatch Zones",
    badge: "Pan-India",
    icon: MapPin,
  },
  {
    id: "rating",
    target: 4.9,
    decimals: 1,
    suffix: " ★",
    label: "Average Captain Rating",
    sublabel: "Background-Verified Drivers",
    badge: "Top Rated",
    icon: Star,
  },
  {
    id: "eta",
    target: 3,
    prefix: "< ",
    suffix: " min",
    label: "Average City Pickup ETA",
    sublabel: "AI-Powered Smart Matching",
    badge: "Live GPS",
    icon: Zap,
  },
];

function AnimatedNumber({
  target,
  decimals = 0,
  prefix = "",
  suffix = "",
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1100;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function PremiumStatsStrip() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <section className="relative overflow-hidden border-y border-slate-200/80 bg-gradient-to-b from-white via-amber-50/25 to-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: "easeOut" }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_45px_rgba(15,23,42,0.1)] transition-shadow"
              >
                {/* Top Accent Bar */}
                <div
                  className="absolute inset-x-0 top-0 h-1.5 transition-all duration-300 group-hover:h-2"
                  style={{ backgroundColor: accent }}
                />

                {/* Subtle Corner Glow */}
                <div
                  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-40 blur-2xl transition-opacity group-hover:opacity-75"
                  style={{ backgroundColor: accent }}
                />

                <div className="relative flex items-start justify-between">
                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.08 }}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-xs"
                    style={{ backgroundColor: accent, color: textOnAccent }}
                  >
                    <Icon className="h-5 w-5" />
                  </motion.div>

                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider"
                    style={{ backgroundColor: softBg, color: "#111827" }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {stat.badge}
                  </span>
                </div>

                <div className="relative mt-4">
                  <p className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
                    <AnimatedNumber
                      target={stat.target}
                      decimals={stat.decimals}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                    />
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">{stat.label}</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">{stat.sublabel}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
