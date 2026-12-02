"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Car,
  Clock,
  Tag,
  User,
  Wallet,
  LayoutDashboard,
  Users,
  Radio,
  BarChart3,
  Settings,
  MoreHorizontal,
  Monitor,
  Smartphone,
  LogOut,
  Building2,
  ShieldCheck,
  Menu,
  X,
  CreditCard,
} from "lucide-react";
import { useSessionStore } from "@/lib/store";
import { apiFetch } from "@/lib/api-client";
import type { UserRole, ViewModePreference } from "@/types/api";
import { PwaInstallBanner } from "./PwaInstallBanner";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function getNavItemsForRole(role: UserRole): NavItem[] {
  switch (role) {
    case "Passenger":
    case "CorporateManager":
      return [
        { id: "home", label: "Home", icon: Home },
        { id: "rides", label: "My Rides", icon: Car },
        { id: "activity", label: "Activity", icon: Clock },
        { id: "offers", label: "Offers", icon: Tag },
        { id: "profile", label: "Profile", icon: User },
      ];
    case "Driver":
      return [
        { id: "home", label: "Home", icon: Home },
        { id: "trips", label: "Trips", icon: Car },
        { id: "earnings", label: "Earnings", icon: Wallet },
        { id: "history", label: "History", icon: Clock },
        { id: "profile", label: "Profile", icon: User },
      ];
    case "FleetOwner":
      return [
        { id: "home", label: "Dashboard", icon: LayoutDashboard },
        { id: "drivers", label: "Drivers", icon: Users },
        { id: "vehicles", label: "Vehicles", icon: Car },
        { id: "bookings", label: "Bookings", icon: Clock },
        { id: "more", label: "More", icon: MoreHorizontal },
      ];
    case "Dispatcher":
      return [
        { id: "home", label: "Live Dispatch", icon: Radio },
        { id: "bookings", label: "Bookings", icon: Clock },
        { id: "drivers", label: "Drivers", icon: Users },
        { id: "trips", label: "Trips", icon: Car },
        { id: "more", label: "More", icon: MoreHorizontal },
      ];
    case "TenantAdmin":
      return [
        { id: "home", label: "Dashboard", icon: LayoutDashboard },
        { id: "operations", label: "Operations", icon: Radio },
        { id: "reports", label: "Reports", icon: BarChart3 },
        { id: "management", label: "Management", icon: Settings },
        { id: "more", label: "More", icon: MoreHorizontal },
      ];
    case "PlatformSuperAdmin":
    default:
      return [
        { id: "home", label: "Tenants", icon: Building2 },
        { id: "revenue", label: "Revenue", icon: BarChart3 },
        { id: "plans", label: "Plans", icon: CreditCard },
        { id: "more", label: "More", icon: MoreHorizontal },
      ];
  }
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const user = useSessionStore((s) => s.user);
  const tenant = useSessionStore((s) => s.tenant);
  const activeTab = useSessionStore((s) => s.activeTab);
  const setActiveTab = useSessionStore((s) => s.setActiveTab);
  const viewModePreference = useSessionStore((s) => s.viewModePreference);
  const setViewModePreference = useSessionStore((s) => s.setViewModePreference);
  const logout = useSessionStore((s) => s.logout);

  const [isMobileViewport, setIsMobileViewport] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const check = () => setIsMobileViewport(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const effectiveMode: "mobile" | "web" =
    viewModePreference === "auto"
      ? isMobileViewport
        ? "mobile"
        : "web"
      : viewModePreference;

  const navItems = getNavItemsForRole(user?.role ?? "Passenger");

  const handleToggleMode = async () => {
    const next: ViewModePreference = effectiveMode === "mobile" ? "web" : "mobile";
    setViewModePreference(next);
    if (user) {
      apiFetch("/api/auth/view-mode", {
        method: "PUT",
        body: JSON.stringify({ preferredViewMode: next }),
      }).catch(() => {});
    }
  };

  const brandName = tenant?.appDisplayName || "RideCloud";

  // --- MOBILE APP MODE (Full-screen native-like experience) ---
  if (effectiveMode === "mobile") {
    return (
      <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-slate-50">
        <PwaInstallBanner />

        {/* Compact Mobile App Header */}
        <header className="safe-pt z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/70 bg-white/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white font-bold text-sm shadow-sm"
              style={{ backgroundColor: "var(--brand-secondary)" }}
            >
              {brandName.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 leading-tight">
                {brandName}
              </p>
              <p className="truncate text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                {user?.role === "Passenger" ? "Rider App" : user?.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleToggleMode}
              title="Switch to Web View"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Web</span>
            </button>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-500 hover:text-rose-600 cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Screen Content */}
        <main className="relative flex-1 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="h-full w-full"
            >
              {children}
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
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? "text-[var(--brand-secondary)]" : "text-slate-500"
                }`}
              >
                <div
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-[var(--brand-secondary)]/12" : ""
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // --- WEB MODE (Adaptive desktop/tablet sidebar + topbar; responsive even on mobile!) ---
  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900">
      <PwaInstallBanner />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-slate-200 md:bg-white">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white font-bold shadow-sm"
            style={{ backgroundColor: "var(--brand-secondary)" }}
          >
            {brandName.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{brandName}</p>
            <p className="truncate text-xs text-slate-500">
              {tenant?.slug ? `${tenant.slug}.ridecloud.io` : "Platform Cloud"}
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--brand-secondary)] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-100 p-4 space-y-2.5">
          <button
            onClick={handleToggleMode}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <Smartphone className="h-3.5 w-3.5" />
            Switch to Mobile App View
          </button>
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">{user?.fullName}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.role}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer when user explicitly switches to Web View on a phone */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-68 flex-col bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="font-bold text-slate-900">{brandName} (Web View)</span>
              <button onClick={() => setDrawerOpen(false)} className="p-1">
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
                      setActiveTab(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-[var(--brand-secondary)] text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              onClick={handleToggleMode}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white"
            >
              <Smartphone className="h-4 w-4" />
              Switch to Mobile App View
            </button>
          </div>
        </div>
      )}

      {/* Main Web Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl border border-slate-200 p-2 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-semibold text-slate-800">
                {navItems.find((n) => n.id === activeTab)?.label ?? "Workspace"}
              </span>
              <span className="hidden sm:inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                Web Mode
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Platform SaaS
            </Link>
            <button
              onClick={handleToggleMode}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mobile App View</span>
              <span className="sm:hidden">App View</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
