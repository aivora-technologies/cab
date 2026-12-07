"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Monitor,
  Smartphone,
  Menu,
  X,
  Car,
  UserCheck,
  Building2,
  Globe,
  Wifi,
  BatteryCharging,
} from "lucide-react";
import { useThemeStore } from "@/lib/theme-store";
import { ThemeCustomizerButton } from "@/components/ui/ThemeCustomizerButton";

export interface AppShellNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

interface AppModeShellProps {
  appType: "customer" | "driver" | "vendor";
  appTitle: string;
  appSubtitle: string;
  accentColor?: string;
  navItems: AppShellNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  headerRight?: React.ReactNode;
  children: (mode: "mobile" | "web") => React.ReactNode;
}

const APP_LINKS = [
  { id: "customer", label: "Customer", href: "/customer", icon: Car },
  { id: "driver", label: "Driver", href: "/driver", icon: UserCheck },
  { id: "vendor", label: "Vendor", href: "/vendor", icon: Building2 },
] as const;

export function AppModeShell({
  appType,
  appTitle,
  appSubtitle,
  accentColor,
  navItems,
  activeTab,
  onTabChange,
  headerRight,
  children,
}: AppModeShellProps) {
  const [isMobileViewport, setIsMobileViewport] = useState(true);
  const [viewMode, setViewMode] = useState<"auto" | "mobile" | "web">("auto");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const themeAccent = useThemeStore((s) => s.accent);
  const themeSoftBg = useThemeStore((s) => s.softBg);
  const themeTextOnAccent = useThemeStore((s) => s.textOnAccent);
  const activeAccent = accentColor && themeAccent === "#FACC15" ? themeAccent : themeAccent;

  useEffect(() => {
    const updateViewport = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const effectiveMode: "mobile" | "web" =
    viewMode === "auto" ? (isMobileViewport ? "mobile" : "web") : viewMode;

  const toggleViewMode = () => {
    setViewMode(effectiveMode === "mobile" ? "web" : "mobile");
  };

  // --- MOBILE APP MODE ---
  // On mobile viewports: full-screen 100dvh native app experience.
  // On desktop viewports (when user switches to Mobile App View): centered 390px phone frame!
  if (effectiveMode === "mobile") {
    return (
      <div
        className={`flex min-h-[100dvh] w-full flex-col ${
          isMobileViewport
            ? "bg-slate-50"
            : "items-center justify-center bg-slate-950 px-4 py-6"
        }`}
      >
        {/* Desktop preview top bar when viewing Mobile App Mode on a large screen */}
        {!isMobileViewport && (
          <div className="mb-4 flex w-full max-w-[420px] items-center justify-between rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-2.5 text-white shadow-xl">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-lime-400" />
              <span className="text-xs font-semibold">Mobile App View</span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/20"
              >
                Website
              </Link>
              <button
                onClick={toggleViewMode}
                className="inline-flex items-center gap-1.5 rounded-lg bg-lime-400 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-lime-300 cursor-pointer"
              >
                <Monitor className="h-3.5 w-3.5" />
                Switch to Web View
              </button>
            </div>
          </div>
        )}

        {/* Mobile Device Frame (Full-bleed on real mobile, Phone shell on desktop) */}
        <div
          className={`relative flex flex-col overflow-hidden bg-slate-50 ${
            isMobileViewport
              ? "h-[100dvh] w-full"
              : "h-[820px] max-h-[86dvh] w-full max-w-[400px] rounded-[2.6rem] border-[8px] border-slate-800 shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
          }`}
        >
          {/* Simulated Phone Status Bar on Desktop Preview */}
          {!isMobileViewport && (
            <div className="flex h-7 shrink-0 items-center justify-between bg-slate-950 px-6 text-[11px] font-semibold text-white">
              <span>9:41</span>
              <div className="h-3.5 w-20 rounded-full bg-slate-800" />
              <div className="flex items-center gap-1.5">
                <Wifi className="h-3 w-3" />
                <BatteryCharging className="h-3.5 w-3.5 text-lime-400" />
              </div>
            </div>
          )}

          {/* Mobile App Top Header */}
          <header className="safe-pt z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-3.5 backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-black shadow-xs"
                style={{ backgroundColor: activeAccent, color: themeTextOnAccent }}
              >
                <Car className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-slate-900 leading-tight">
                  {appTitle}
                </p>
                <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {appSubtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {headerRight}
              <ThemeCustomizerButton compact />
              <button
                onClick={toggleViewMode}
                title="Switch to Web View"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 hover:bg-slate-200 cursor-pointer"
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Web</span>
              </button>
            </div>
          </header>

          {/* App Switcher Strip inside Mobile */}
          <div className="flex shrink-0 items-center justify-between gap-1 border-b border-slate-100 bg-slate-50 px-3 py-1.5">
            <div className="flex items-center gap-1">
              {APP_LINKS.map((app) => {
                const active = app.id === appType;
                return (
                  <Link
                    key={app.id}
                    href={app.href}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                      active
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-200/70"
                    }`}
                  >
                    {app.label}
                  </Link>
                );
              })}
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-slate-900"
            >
              <Globe className="h-3 w-3" /> Site
            </Link>
          </div>

          {/* Mobile Screen Body */}
          <main className="relative flex-1 overflow-y-auto overflow-x-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="h-full w-full"
              >
                {children("mobile")}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Native Bottom Navigation Bar */}
          <nav className="safe-pb z-30 grid shrink-0 grid-cols-5 border-t border-slate-200/80 bg-white/95 pt-1.5 backdrop-blur-md">
            {navItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                    active ? "text-slate-950" : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <div
                    className="relative flex h-7 w-11 items-center justify-center rounded-full transition-colors"
                    style={active ? { backgroundColor: themeSoftBg } : undefined}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {item.badge !== undefined && (
                      <span className="absolute -top-0.5 right-1 rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-full px-1">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    );
  }

  // --- WEB VIEW MODE (Responsive Desktop Sidebar + Mobile Drawer) ---
  return (
    <div className="flex min-h-screen w-full bg-slate-100 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-slate-200 md:bg-white">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl font-black shadow-xs"
            style={{ backgroundColor: activeAccent, color: themeTextOnAccent }}
          >
            <Car className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-slate-900">{appTitle}</p>
            <p className="truncate text-[11px] font-medium text-slate-500">{appSubtitle}</p>
          </div>
        </div>

        <div className="flex-1 space-y-1 p-3">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            App Screens
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "shadow-sm font-extrabold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                style={active ? { backgroundColor: activeAccent, color: themeTextOnAccent } : undefined}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-lime-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-5">
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Switch Role App
            </p>
            <div className="space-y-1">
              {APP_LINKS.map((app) => {
                const Icon = app.icon;
                const active = app.id === appType;
                return (
                  <Link
                    key={app.id}
                    href={app.href}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-lime-100 text-slate-950"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{app.label} App</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 p-4 space-y-2">
          <button
            onClick={toggleViewMode}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            <Smartphone className="h-4 w-4 text-lime-400" />
            Switch to Mobile App View
          </button>
          <Link
            href="/"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Globe className="h-3.5 w-3.5" /> Back to Cab Website
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer when user switched to Web View on a phone */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-72 flex-col bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="font-extrabold text-slate-900">{appTitle}</p>
                <p className="text-[11px] text-slate-500">Web Dashboard View</p>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="p-1.5">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-1 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active ? "bg-slate-950 text-white" : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-4 space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase text-slate-400">
                  Switch App
                </p>
                {APP_LINKS.map((app) => (
                  <Link
                    key={app.id}
                    href={app.href}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {app.label} App
                  </Link>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setDrawerOpen(false);
                toggleViewMode();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2.5 text-xs font-bold text-white"
            >
              <Smartphone className="h-4 w-4 text-lime-400" />
              Back to Mobile App View
            </button>
          </div>
        </div>
      )}

      {/* Main Web Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl border border-slate-200 p-2 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-extrabold text-slate-900">
                {navItems.find((n) => n.id === activeTab)?.label ?? appTitle}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                Web View
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {headerRight}
            <ThemeCustomizerButton compact />
            <div className="hidden lg:flex items-center gap-1 rounded-full bg-slate-100 p-1">
              {APP_LINKS.map((app) => (
                <Link
                  key={app.id}
                  href={app.href}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    app.id === appType
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {app.label}
                </Link>
              ))}
            </div>
            <button
              onClick={toggleViewMode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Smartphone className="h-3.5 w-3.5 text-lime-400" />
              <span className="hidden sm:inline">Mobile App View</span>
              <span className="sm:hidden">Mobile</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {children("web")}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
