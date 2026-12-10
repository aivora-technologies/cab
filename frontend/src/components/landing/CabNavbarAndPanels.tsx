"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Car, Menu, X } from "lucide-react";
import { ThemeCustomizerButton } from "@/components/ui/ThemeCustomizerButton";
import { useThemeStore } from "@/lib/theme-store";

const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/modules", label: "Modules" },
  { href: "/features", label: "Features" },
  { href: "/resources", label: "Resources" },
  { href: "/pricing", label: "Pricing" },
  { href: "/api-sandbox", label: "API Sandbox" },
];

export function CabNavbarAndPanels() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand -> Home */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <motion.div
            whileHover={{ rotate: -6, scale: 1.05 }}
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl shadow-sm transition-colors"
            style={{ backgroundColor: accent, color: textOnAccent }}
          >
            <Car className="h-5 w-5" />
          </motion.div>
          <div className="leading-none">
            <span className="text-base sm:text-lg font-black tracking-tight text-slate-950">
              Ola <span style={{ color: accent === "#FACC15" ? "#CA8A04" : accent }}>OS</span>
            </span>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Cab Mobility
            </p>
          </div>
        </Link>

        {/* Center Multi-Page Links */}
        <nav className="hidden xl:flex items-center gap-1 text-[13px] font-semibold text-slate-700">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-1.5 transition ${
                  active ? "text-slate-950 font-extrabold shadow-2xs" : "hover:bg-slate-50"
                }`}
                style={active ? { backgroundColor: softBg } : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Buttons -> Dedicated Pages + Theme Picker */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeCustomizerButton />

          <Link
            href="/demo"
            className="hidden md:inline-flex h-9 items-center rounded-xl border-2 px-3 text-xs font-extrabold transition hover:opacity-85"
            style={{
              borderColor: accent,
              color: "#0F172A",
              backgroundColor: pathname === "/demo" ? softBg : "#FFFFFF",
            }}
          >
            Book a Demo
          </Link>

          <Link
            href="/onboard"
            className="inline-flex h-9 items-center rounded-xl px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-extrabold shadow-sm transition hover:opacity-90 active:scale-[0.98]"
            style={{ backgroundColor: accent, color: textOnAccent }}
          >
            Register<span className="hidden sm:inline">&nbsp;Now</span>
          </Link>

          <Link
            href="/login"
            className="inline-flex h-9 items-center rounded-xl border border-slate-300 bg-white px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-extrabold text-slate-900 hover:bg-slate-50 transition"
          >
            Login
          </Link>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 xl:hidden cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Multi-Page Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-200 bg-slate-50 px-4 py-3 xl:hidden"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[...NAV_LINKS, { href: "/demo", label: "Book a Demo" }, { href: "/services", label: "Services" }].map(
                (item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-xs font-bold text-slate-800 hover:bg-slate-100"
                      style={active ? { backgroundColor: softBg, borderColor: accent } : undefined}
                    >
                      {item.label}
                    </Link>
                  );
                }
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
