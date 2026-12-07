"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Car,
  ChevronDown,
  UserCheck,
  Building2,
  Radio,
  MapPin,
  Calculator,
  ShieldCheck,
  Wallet,
  BookOpen,
  FileText,
  Code2,
  Sparkles,
  CheckCircle2,
  X,
  ArrowRight,
  Play,
  Menu,
} from "lucide-react";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { ThemeCustomizerButton } from "@/components/ui/ThemeCustomizerButton";
import { useThemeStore } from "@/lib/theme-store";

type ActivePanel =
  | null
  | "products"
  | "modules"
  | "features"
  | "resources"
  | "pricing"
  | "sandbox"
  | "demo"
  | "register"
  | "login";

const MODULE_DETAILS = [
  {
    id: "gps",
    icon: MapPin,
    title: "Live GPS & Route Engine",
    desc: "Real-time driver tracking, ETA calculation, and OSRM/polyline routing.",
    specs: [
      "Sub-second SignalR coordinate streaming",
      "Auto-recalculated pickup & dropoff ETA",
      "Curved polyline fallback when offline",
    ],
    ctaLabel: "See Live Map in Customer App",
    ctaHref: "/customer",
  },
  {
    id: "fare",
    icon: Calculator,
    title: "Dynamic Fare & Surge",
    desc: "Base + per-km pricing, airport flat rates, rentals, and promo codes.",
    specs: [
      "Category-wise tariffs (Auto, Mini, Sedan, SUV, Bike)",
      "Airport zero-surge flat zone rules",
      "Instant promo validation (RIDE50, AIRPORT150)",
    ],
    ctaLabel: "Test Fare Quotes in Sandbox",
    ctaAction: "sandbox" as const,
  },
  {
    id: "otp",
    icon: ShieldCheck,
    title: "OTP Start & SOS Safety",
    desc: "4-digit PIN verification before trip start and 24x7 SOS contact alerts.",
    specs: [
      "Trip cannot start without matching 4-digit OTP",
      "Live trip share link for emergency contacts",
      "Verified DL, RC & commercial insurance badges",
    ],
    ctaLabel: "Try OTP Flow in Driver App",
    ctaHref: "/driver",
  },
  {
    id: "ledger",
    icon: Wallet,
    title: "Automated Ledger & Payouts",
    desc: "Instant IMPS driver payouts and 25% automated vendor commission splits.",
    specs: [
      "Per-ride net captain payout & incentive tracking",
      "25% automated fleet vendor commission split",
      "Weekly bank settlement & instant IMPS payout",
    ],
    ctaLabel: "Open Vendor Settlements",
    ctaHref: "/vendor",
  },
];

const RESOURCE_DETAILS = [
  {
    id: "playbook",
    icon: BookOpen,
    title: "City Launch Playbook",
    desc: "Step-by-step guide to launch cabs in a new city in 48 hours.",
    checklist: [
      "1. Configure city geofence, currency & base/km tariffs",
      "2. Onboard initial 15–25 captains via Vendor App",
      "3. Activate RIDE50 launch promo & airport flat zones",
    ],
    ctaLabel: "Start City Onboarding",
    ctaAction: "register" as const,
  },
  {
    id: "kyc",
    icon: FileText,
    title: "Driver & Vendor KYC Kit",
    desc: "Checklist for DL, RC, commercial insurance & permit verification.",
    checklist: [
      "Commercial Driving License (LMV-TR / Badge)",
      "Vehicle RC + Fitness Certificate + PUC",
      "Commercial Passenger Insurance & Tourist Permit",
    ],
    ctaLabel: "View Captain Compliance UI",
    ctaHref: "/driver",
  },
  {
    id: "api",
    icon: Code2,
    title: "REST & SignalR API Guide",
    desc: "Integrate custom payment gateways, SMS OTP, and fleet telematics.",
    checklist: [
      "POST /api/rides/quotes — Instant multi-tier fare quotes",
      "POST /api/rides — Create booking & generate 4-digit OTP",
      "SignalR /hubs/dispatch — Live GPS & status events",
    ],
    ctaLabel: "Open Interactive API Sandbox",
    ctaAction: "sandbox" as const,
  },
];

const SANDBOX_ENDPOINTS = [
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

export function CabNavbarAndPanels() {
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedModuleId, setSelectedModuleId] = useState<string>("gps");
  const [selectedResourceId, setSelectedResourceId] = useState<string>("playbook");
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>("quotes");
  const [sandboxOutput, setSandboxOutput] = useState<string | null>(null);

  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  // Auto-filled Book a Demo state
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({
    company: "MetroCab Mobility Pvt Ltd",
    name: "Rahul Sharma",
    email: "rahul@metrocab.in",
    phone: "+91 98450 22334",
    fleetSize: "50 - 200 Cabs",
    city: "Bengaluru",
  });

  // Auto-filled Register Now state
  const [regRole, setRegRole] = useState<"Customer" | "Driver" | "Vendor">("Vendor");
  const [regSubmitted, setRegSubmitted] = useState(false);
  const [regForm, setRegForm] = useState({
    fullName: "Vikramaditya Rao",
    phone: "+91 99001 77889",
    email: "vikram@rapidcabs.in",
    city: "Bengaluru",
    vehicleOrFleet: "12 Sedan & EV Cabs",
  });

  // Auto-filled Login state
  const [loginEmail, setLoginEmail] = useState("rider@olaos.in");
  const [loginPassword, setLoginPassword] = useState("Demo@1234");

  const togglePanel = (panel: ActivePanel) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
    setDemoSubmitted(false);
    setRegSubmitted(false);
  };

  const handleRolePreset = (role: "Customer" | "Driver" | "Vendor") => {
    setRegRole(role);
    setRegSubmitted(false);
    if (role === "Customer") {
      setRegForm({
        fullName: "Aarav Mehta",
        phone: "+91 98450 77890",
        email: "aarav@olaos.in",
        city: "Bengaluru",
        vehicleOrFleet: "UPI / Ola Money Auto-Pay",
      });
    } else if (role === "Driver") {
      setRegForm({
        fullName: "Rajesh Kumar",
        phone: "+91 98450 11234",
        email: "rajesh.captain@olaos.in",
        city: "Bengaluru",
        vehicleOrFleet: "Maruti Dzire CNG · KA 03 MN 4821",
      });
    } else {
      setRegForm({
        fullName: "Vikramaditya Rao",
        phone: "+91 99001 77889",
        email: "vikram@rapidcabs.in",
        city: "Bengaluru",
        vehicleOrFleet: "12 Sedan & EV Cabs",
      });
    }
  };

  const activeModule = MODULE_DETAILS.find((m) => m.id === selectedModuleId) ?? MODULE_DETAILS[0];
  const activeResource =
    RESOURCE_DETAILS.find((r) => r.id === selectedResourceId) ?? RESOURCE_DETAILS[0];
  const activeEndpoint =
    SANDBOX_ENDPOINTS.find((e) => e.id === selectedEndpointId) ?? SANDBOX_ENDPOINTS[0];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
      {/* Main Navbar Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand */}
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

        {/* Center Menu Items */}
        <nav className="hidden xl:flex items-center gap-1 text-[13px] font-semibold text-slate-700">
          {(
            [
              { id: "products", label: "Products", hasDrop: true },
              { id: "modules", label: "Modules", hasDrop: true },
              { id: "features", label: "Features", hasDrop: false },
              { id: "resources", label: "Resources", hasDrop: true },
              { id: "pricing", label: "Pricing", hasDrop: false },
              { id: "sandbox", label: "API Sandbox", hasDrop: false },
            ] as const
          ).map((item) => {
            const active = activePanel === item.id;
            return (
              <button
                key={item.id}
                onClick={() => togglePanel(item.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                  active ? "text-slate-950 font-bold" : "hover:bg-slate-50"
                }`}
                style={active ? { backgroundColor: softBg } : undefined}
              >
                <span>{item.label}</span>
                {item.hasDrop && (
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${active ? "rotate-180" : ""}`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Buttons + Custom Color Picker (Fully Responsive) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeCustomizerButton />

          <button
            onClick={() => togglePanel("demo")}
            className="hidden md:inline-flex h-9 items-center rounded-xl border-2 px-3 text-xs font-extrabold transition hover:opacity-85 cursor-pointer"
            style={{
              borderColor: accent,
              color: "#0F172A",
              backgroundColor: activePanel === "demo" ? softBg : "#FFFFFF",
            }}
          >
            Book a Demo
          </button>

          <button
            onClick={() => togglePanel("register")}
            className="inline-flex h-9 items-center rounded-xl px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-extrabold shadow-sm transition hover:opacity-90 active:scale-[0.98] cursor-pointer"
            style={{ backgroundColor: accent, color: textOnAccent }}
          >
            Register<span className="hidden sm:inline">&nbsp;Now</span>
          </button>

          <button
            onClick={() => togglePanel("login")}
            className="inline-flex h-9 items-center rounded-xl border border-slate-300 bg-white px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-extrabold text-slate-900 hover:bg-slate-50 transition cursor-pointer"
          >
            Login
          </button>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 xl:hidden cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Nav Strip */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-200 bg-slate-50 px-4 py-3 xl:hidden"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "products", label: "Products" },
                  { id: "modules", label: "Modules" },
                  { id: "features", label: "Features" },
                  { id: "resources", label: "Resources" },
                  { id: "pricing", label: "Pricing" },
                  { id: "sandbox", label: "API Sandbox" },
                  { id: "demo", label: "Book a Demo" },
                  { id: "register", label: "Register Now" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    togglePanel(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responsive Animated Dropdown / Detail Panel Directly Under Navbar */}
      <AnimatePresence>
        {activePanel && (
          <motion.div
            key={activePanel}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="border-t border-slate-200 bg-white shadow-2xl max-h-[78dvh] overflow-y-auto"
          >
            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                  style={{ backgroundColor: softBg, color: "#111827" }}
                >
                  <Sparkles className="h-3 w-3" />
                  {activePanel === "demo"
                    ? "Auto-Filled Demo Request"
                    : activePanel === "register"
                    ? "Auto-Filled Quick Registration"
                    : activePanel === "login"
                    ? "Auto-Filled 1-Click Login"
                    : activePanel}
                </span>
                <button
                  onClick={() => setActivePanel(null)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" /> Close
                </button>
              </div>

              {/* PRODUCTS PANEL */}
              {activePanel === "products" && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      icon: Car,
                      title: "Customer Rider App",
                      desc: "Mobile-first booking, live map, 4-digit OTP, UPI & Ola Money wallet.",
                      href: "/customer",
                      badge: "Mobile + Web",
                    },
                    {
                      icon: UserCheck,
                      title: "Driver Captain App",
                      desc: "Go Online toggle, incoming trip queue, OTP start & instant payouts.",
                      href: "/driver",
                      badge: "Partner App",
                    },
                    {
                      icon: Building2,
                      title: "Vendor & Fleet App",
                      desc: "Onboard drivers, manage cabs/EVs, track commission & settlements.",
                      href: "/vendor",
                      badge: "Fleet Portal",
                    },
                    {
                      icon: Radio,
                      title: "Live Dispatch Console",
                      desc: "Real-time manual + auto-dispatch board for city operations.",
                      href: "/app",
                      badge: "Control Tower",
                    },
                  ].map((p) => {
                    const Icon = p.icon;
                    return (
                      <Link
                        key={p.title}
                        href={p.href}
                        onClick={() => setActivePanel(null)}
                        className="group rounded-2xl border border-slate-200 bg-white p-4 hover:shadow-md transition flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <div
                              className="flex h-9 w-9 items-center justify-center rounded-xl"
                              style={{ backgroundColor: softBg, color: "#111827" }}
                            >
                              <Icon className="h-4.5 w-4.5" />
                            </div>
                            <Badge tone="neutral">{p.badge}</Badge>
                          </div>
                          <h4 className="mt-2.5 text-sm font-extrabold text-slate-950">{p.title}</h4>
                          <p className="mt-1 text-xs text-slate-600">{p.desc}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-900 group-hover:translate-x-0.5 transition">
                          Open App <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* MODULES PANEL (Interactive Cards -> Detail Strip Below) */}
              {activePanel === "modules" && (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {MODULE_DETAILS.map((m) => {
                      const Icon = m.icon;
                      const selected = m.id === selectedModuleId;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setSelectedModuleId(m.id)}
                          className="rounded-2xl border p-4 text-left transition cursor-pointer"
                          style={
                            selected
                              ? { backgroundColor: softBg, borderColor: accent }
                              : { backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }
                          }
                        >
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-lg"
                            style={{ backgroundColor: accent, color: textOnAccent }}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <h4 className="mt-2.5 text-sm font-extrabold text-slate-950">{m.title}</h4>
                          <p className="mt-1 text-xs text-slate-600">{m.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Auto-filled Module Detail Bar */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        {activeModule.title} — Included Capabilities
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeModule.specs.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-800"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    {"ctaHref" in activeModule && activeModule.ctaHref ? (
                      <Link href={activeModule.ctaHref} onClick={() => setActivePanel(null)}>
                        <Button
                          size="sm"
                          className="shrink-0 font-extrabold"
                          style={{ backgroundColor: accent, color: textOnAccent }}
                        >
                          {activeModule.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => setActivePanel(activeModule.ctaAction ?? "sandbox")}
                        className="shrink-0 font-extrabold"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        {activeModule.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* FEATURES PANEL */}
              {activePanel === "features" && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      title: "Mobile-First + Web Switcher",
                      desc: "Native bottom sheets on phones with 1-tap switch to desktop Web View.",
                      href: "/customer",
                    },
                    {
                      title: "6 Cab Verticals Built-In",
                      desc: "Daily, Auto, Bike Express, Hourly Rentals, Outstation & Airport.",
                      href: "/customer",
                    },
                    {
                      title: "Driver & Vendor Operations",
                      desc: "Live OTP trip start, streak incentives & 25% vendor settlements.",
                      href: "/vendor",
                    },
                  ].map((f) => (
                    <Link
                      key={f.title}
                      href={f.href}
                      onClick={() => setActivePanel(null)}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4 hover:bg-white hover:shadow-md transition space-y-1.5"
                    >
                      <div className="flex items-center gap-2 text-xs font-extrabold text-slate-950">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>{f.title}</span>
                      </div>
                      <p className="text-xs text-slate-600">{f.desc}</p>
                    </Link>
                  ))}
                </div>
              )}

              {/* RESOURCES PANEL (Interactive Cards -> Checklist Below) */}
              {activePanel === "resources" && (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {RESOURCE_DETAILS.map((r) => {
                      const Icon = r.icon;
                      const selected = r.id === selectedResourceId;
                      return (
                        <button
                          key={r.id}
                          onClick={() => setSelectedResourceId(r.id)}
                          className="rounded-2xl border p-4 text-left transition cursor-pointer"
                          style={
                            selected
                              ? { backgroundColor: softBg, borderColor: accent }
                              : { backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }
                          }
                        >
                          <Icon className="h-5 w-5 text-slate-900" />
                          <h4 className="mt-2 text-sm font-extrabold text-slate-950">{r.title}</h4>
                          <p className="mt-1 text-xs text-slate-600">{r.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        {activeResource.title} — Action Steps
                      </p>
                      <ul className="space-y-1 text-xs font-semibold text-slate-800">
                        {activeResource.checklist.map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {"ctaHref" in activeResource && activeResource.ctaHref ? (
                      <Link href={activeResource.ctaHref} onClick={() => setActivePanel(null)}>
                        <Button
                          size="sm"
                          className="shrink-0 font-extrabold"
                          style={{ backgroundColor: accent, color: textOnAccent }}
                        >
                          {activeResource.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => setActivePanel(activeResource.ctaAction ?? "register")}
                        className="shrink-0 font-extrabold"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        {activeResource.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* PRICING PANEL */}
              {activePanel === "pricing" && (
                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    { name: "Starter Fleet", price: "₹4,999/mo", info: "Up to 25 Cabs · Customer & Driver Apps" },
                    { name: "Growth Mobility", price: "₹14,999/mo", info: "Up to 200 Cabs · Vendor Portal + Outstation" },
                    { name: "Enterprise Cloud", price: "₹39,999/mo", info: "Unlimited Cabs · Custom Domain + API Access" },
                  ].map((plan, idx) => (
                    <Card
                      key={plan.name}
                      className="p-4 flex items-center justify-between gap-3"
                      style={idx === 1 ? { backgroundColor: softBg, borderColor: accent } : undefined}
                    >
                      <div>
                        <p className="text-sm font-extrabold text-slate-950">{plan.name}</p>
                        <p className="text-xs text-slate-600">{plan.info}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-black text-slate-950">{plan.price}</p>
                        <Button
                          size="sm"
                          onClick={() => togglePanel("register")}
                          className="mt-1 h-7 px-2.5 text-[11px] font-extrabold"
                          style={{ backgroundColor: accent, color: textOnAccent }}
                        >
                          Select
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* API SANDBOX PANEL (Multi-Endpoint Interactive Switcher) */}
              {activePanel === "sandbox" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {SANDBOX_ENDPOINTS.map((ep) => {
                      const active = ep.id === selectedEndpointId;
                      return (
                        <button
                          key={ep.id}
                          onClick={() => {
                            setSelectedEndpointId(ep.id);
                            setSandboxOutput(null);
                          }}
                          className="rounded-full px-3.5 py-1.5 text-xs font-extrabold border transition cursor-pointer"
                          style={
                            active
                              ? { backgroundColor: accent, color: textOnAccent, borderColor: accent }
                              : { backgroundColor: "#FFFFFF", color: "#334155", borderColor: "#E2E8F0" }
                          }
                        >
                          {ep.label} ({ep.method.split(" ")[0]})
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-2xl bg-slate-950 p-4 text-xs text-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold truncate" style={{ color: accent }}>
                          {activeEndpoint.method} (Auto-Filled)
                        </span>
                        <Button
                          size="sm"
                          onClick={() => setSandboxOutput(JSON.stringify(activeEndpoint.response, null, 2))}
                          className="h-7 shrink-0 text-[11px] font-extrabold"
                          style={{ backgroundColor: accent, color: textOnAccent }}
                        >
                          <Play className="h-3 w-3" /> Run Test
                        </Button>
                      </div>
                      <pre className="overflow-x-auto text-[11px] text-slate-300">
                        {activeEndpoint.payload}
                      </pre>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
                      <p className="font-bold text-slate-900 mb-2">Live Sandbox Response</p>
                      <pre className="overflow-x-auto text-[11px] text-emerald-700 font-mono">
                        {sandboxOutput || 'Click "Run Test" to simulate live API response...'}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* BOOK A DEMO PANEL (AUTO-FILLED) */}
              {activePanel === "demo" && (
                <div
                  className="rounded-2xl border p-4 sm:p-5"
                  style={{ backgroundColor: softBg, borderColor: accent }}
                >
                  {demoSubmitted ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                        <div>
                          <p className="text-sm font-extrabold text-slate-950">
                            Demo Confirmed for {demoForm.company}!
                          </p>
                          <p className="text-xs text-slate-600">
                            Calendar invite sent to {demoForm.email} · City: {demoForm.city}
                          </p>
                        </div>
                      </div>
                      <Link href="/vendor">
                        <Button
                          size="sm"
                          style={{ backgroundColor: accent, color: textOnAccent }}
                          className="font-extrabold"
                        >
                          Open Vendor Demo Now <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-slate-950">
                          Book a Live Cab Platform Demo (Details Auto-Filled)
                        </p>
                        <span className="text-[11px] font-bold text-slate-700">
                          <Sparkles className="inline h-3 w-3" /> Ready to submit
                        </span>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                        <Input
                          value={demoForm.company}
                          onChange={(e) => setDemoForm({ ...demoForm, company: e.target.value })}
                          placeholder="Company Name"
                          className="h-10 text-xs"
                        />
                        <Input
                          value={demoForm.name}
                          onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                          placeholder="Your Name"
                          className="h-10 text-xs"
                        />
                        <Input
                          value={demoForm.email}
                          onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                          placeholder="Work Email"
                          className="h-10 text-xs"
                        />
                        <Input
                          value={demoForm.phone}
                          onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                          placeholder="Phone"
                          className="h-10 text-xs"
                        />
                        <Select
                          value={demoForm.fleetSize}
                          onChange={(e) => setDemoForm({ ...demoForm, fleetSize: e.target.value })}
                          className="h-10 text-xs"
                        >
                          <option>10 - 50 Cabs</option>
                          <option>50 - 200 Cabs</option>
                          <option>200+ Cabs</option>
                        </Select>
                        <Button
                          onClick={() => setDemoSubmitted(true)}
                          style={{ backgroundColor: accent, color: textOnAccent }}
                          className="h-10 text-xs font-extrabold"
                        >
                          Confirm Demo
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* REGISTER NOW PANEL (AUTO-FILLED) */}
              {activePanel === "register" && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-slate-950">
                      Quick Register (Auto-Filled by Role)
                    </p>
                    <div className="flex gap-1.5">
                      {(["Customer", "Driver", "Vendor"] as const).map((r) => (
                        <button
                          key={r}
                          onClick={() => handleRolePreset(r)}
                          className="rounded-full px-3 py-1 text-xs font-extrabold cursor-pointer border"
                          style={
                            regRole === r
                              ? { backgroundColor: accent, color: textOnAccent, borderColor: accent }
                              : { backgroundColor: "#FFFFFF", color: "#334155", borderColor: "#E2E8F0" }
                          }
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {regSubmitted ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                      <p className="text-xs font-bold text-emerald-900">
                        Registered {regForm.fullName} ({regRole}) in {regForm.city}!
                      </p>
                      <Link
                        href={
                          regRole === "Customer"
                            ? "/customer"
                            : regRole === "Driver"
                            ? "/driver"
                            : "/vendor"
                        }
                      >
                        <Button
                          size="sm"
                          style={{ backgroundColor: accent, color: textOnAccent }}
                          className="font-extrabold"
                        >
                          Open {regRole} App <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                      <Input
                        value={regForm.fullName}
                        onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                        className="h-10 text-xs"
                      />
                      <Input
                        value={regForm.phone}
                        onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                        className="h-10 text-xs"
                      />
                      <Input
                        value={regForm.email}
                        onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                        className="h-10 text-xs"
                      />
                      <Input
                        value={regForm.city}
                        onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                        className="h-10 text-xs"
                      />
                      <Input
                        value={regForm.vehicleOrFleet}
                        onChange={(e) => setRegForm({ ...regForm, vehicleOrFleet: e.target.value })}
                        className="h-10 text-xs"
                      />
                      <Button
                        onClick={() => setRegSubmitted(true)}
                        style={{ backgroundColor: accent, color: textOnAccent }}
                        className="h-10 text-xs font-extrabold"
                      >
                        Register {regRole}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* LOGIN PANEL (AUTO-FILLED) */}
              {activePanel === "login" && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-3">
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 items-center">
                    <Input
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Email or Phone"
                      className="h-10 text-xs"
                    />
                    <Input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Password"
                      className="h-10 text-xs"
                    />
                    <Link href="/customer">
                      <Button
                        className="w-full h-10 text-xs font-extrabold"
                        style={{ backgroundColor: accent, color: textOnAccent }}
                      >
                        Instant Login → Customer App
                      </Button>
                    </Link>
                    <div className="flex gap-1.5">
                      <Link href="/driver" className="flex-1">
                        <Button variant="outline" className="w-full h-10 text-xs font-bold">
                          Driver
                        </Button>
                      </Link>
                      <Link href="/vendor" className="flex-1">
                        <Button variant="outline" className="w-full h-10 text-xs font-bold">
                          Vendor
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
