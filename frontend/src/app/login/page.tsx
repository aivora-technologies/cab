"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Car, KeyRound, Smartphone, UserPlus, Sparkles, ArrowLeft } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import type { AuthResponse, UserRole } from "@/types/api";

const DEMO_ACCOUNTS = [
  { label: "Passenger (Rider PWA)", email: "rider@velox.cab", slug: "velox", role: "Passenger" },
  { label: "Driver Partner", email: "driver@velox.cab", slug: "velox", role: "Driver" },
  { label: "Live Dispatcher", email: "dispatch@velox.cab", slug: "velox", role: "Dispatcher" },
  { label: "Fleet Owner", email: "fleet@velox.cab", slug: "velox", role: "FleetOwner" },
  { label: "Company Admin (Velox)", email: "admin@velox.cab", slug: "velox", role: "TenantAdmin" },
  { label: "Aurum Luxury Admin (NYC)", email: "admin@aurum.cab", slug: "aurum", role: "TenantAdmin" },
  { label: "Platform SaaS Owner", email: "superadmin@ridecloud.io", slug: "velox", role: "SuperAdmin" },
];

export default function LoginPage() {
  const router = useRouter();
  const tenant = useSessionStore((s) => s.tenant);
  const tenantSlug = useSessionStore((s) => s.tenantSlug);
  const setTenantSlug = useSessionStore((s) => s.setTenantSlug);
  const setSession = useSessionStore((s) => s.setSession);

  const [mode, setMode] = useState<"password" | "otp" | "register">("password");
  const [emailOrPhone, setEmailOrPhone] = useState("rider@velox.cab");
  const [password, setPassword] = useState("Demo@1234");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [registerRole, setRegisterRole] = useState<"Passenger" | "Driver">("Passenger");
  const [otpTarget, setOtpTarget] = useState("+14155550104");
  const [otpCode, setOtpCode] = useState("");
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const inferRoleFromEmail = (email: string): UserRole => {
    const e = email.toLowerCase();
    if (e.includes("driver")) return "Driver";
    if (e.includes("fleet") || e.includes("vendor")) return "FleetOwner";
    if (e.includes("dispatch")) return "Dispatcher";
    if (e.includes("superadmin")) return "PlatformSuperAdmin";
    if (e.includes("admin")) return "TenantAdmin";
    return "Passenger";
  };

  const routeForRole = (role: UserRole, isOfflineDemo: boolean) => {
    if (role === "Driver") return "/driver";
    if (role === "FleetOwner") return "/vendor";
    if (role === "Passenger" || role === "CorporateManager") return "/customer";
    return isOfflineDemo ? "/vendor" : "/app";
  };

  const buildOfflineDemoAuth = (
    email: string,
    role: UserRole,
    slug: string,
    nameOverride?: string
  ): AuthResponse => ({
    accessToken: `demo-token-${Date.now()}`,
    refreshToken: `demo-refresh-${Date.now()}`,
    expiresAtUtc: new Date(Date.now() + 86400_000).toISOString(),
    user: {
      id: `demo-${role.toLowerCase()}`,
      tenantId: slug,
      fullName:
        nameOverride ||
        (role === "Driver"
          ? "Rajesh Kumar"
          : role === "FleetOwner"
          ? "Vikramaditya Rao"
          : "Aarav Mehta"),
      email,
      phoneNumber: "+91 98450 77890",
      role,
      preferredViewMode: "auto",
      isEmailVerified: true,
      isPhoneVerified: true,
      permissions: [],
    },
    tenant: {
      tenantId: slug,
      name: slug === "aurum" ? "Aurum Black" : "Ola OS Mobility",
      slug,
      appDisplayName: slug === "aurum" ? "Aurum Black" : "Ola OS",
      tagline: "City, Airport, Bike & Outstation rides",
      brandPrimaryColor: "#0F172A",
      brandSecondaryColor: "#FACC15",
      brandAccentColor: "#10B981",
      currencyCode: "INR",
      countryCode: "IN",
      supportEmail: "support@olaos.in",
      supportPhone: "+91 1800 102 7433",
      enabledRideCategories: ["City", "Airport", "Outstation", "HourlyRental", "Bike", "AutoRickshaw"],
      defaultCommissionPercent: 25,
      autoDispatchEnabled: true,
      subscriptionTierName: "Growth Mobility",
      subscriptionStatus: "Active",
    },
  });

  const handlePasswordLogin = async (
    customEmail?: string,
    customPass?: string,
    customSlug?: string
  ) => {
    setError(null);
    setLoading(true);
    const targetEmail = customEmail ?? emailOrPhone;
    const slug = customSlug ?? tenantSlug;
    if (customSlug) setTenantSlug(customSlug);
    try {
      const auth = await apiFetch<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          emailOrPhone: targetEmail,
          password: customPass ?? password,
          tenantSlug: slug,
        }),
      });
      setSession(auth);
      router.push(routeForRole(auth.user.role, false));
    } catch (err) {
      if (!(err instanceof ApiError)) {
        const role = inferRoleFromEmail(targetEmail);
        const demoAuth = buildOfflineDemoAuth(targetEmail, role, slug);
        setSession(demoAuth);
        router.push(routeForRole(role, true));
      } else {
        setError(err.message || "Sign-in failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const auth = await apiFetch<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          tenantSlug,
          fullName,
          email: emailOrPhone,
          phoneNumber: phone,
          password,
          role: registerRole,
        }),
      });
      setSession(auth);
      router.push(routeForRole(auth.user.role, false));
    } catch (err) {
      if (!(err instanceof ApiError)) {
        const demoAuth = buildOfflineDemoAuth(emailOrPhone, registerRole, tenantSlug, fullName);
        setSession(demoAuth);
        router.push(routeForRole(registerRole, true));
      } else {
        setError(err.message || "Registration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string; demoOtpHint: string }>("/api/auth/otp/request", {
        method: "POST",
        body: JSON.stringify({ tenantSlug, target: otpTarget, purpose: "Login" }),
      });
      setOtpHint(res.demoOtpHint);
      setOtpCode(res.demoOtpHint);
    } catch (err) {
      if (!(err instanceof ApiError)) {
        setOtpHint("4821");
        setOtpCode("4821");
      } else {
        setError(err.message || "Failed to send OTP.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const auth = await apiFetch<AuthResponse>("/api/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ tenantSlug, target: otpTarget, code: otpCode }),
      });
      setSession(auth);
      router.push(routeForRole(auth.user.role, false));
    } catch (err) {
      if (!(err instanceof ApiError)) {
        const demoAuth = buildOfflineDemoAuth(otpTarget, "Passenger", tenantSlug);
        setSession(demoAuth);
        router.push("/customer");
      } else {
        setError(err.message || "OTP verification failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Ola OS Home
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Workspace:</span>
            <Select
              value={tenantSlug}
              onChange={(e) => setTenantSlug(e.target.value)}
              className="h-8 w-40 text-xs font-semibold"
            >
              <option value="velox">Velox Mobility (SF)</option>
              <option value="aurum">Aurum Executive (NYC)</option>
            </Select>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-12">
          {/* Auth Form */}
          <Card className="md:col-span-7 p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: tenant?.brandSecondaryColor || "#2563EB" }}
              >
                <Car className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900">
                  {tenant?.appDisplayName || "Velox Ride"}
                </h1>
                <p className="text-xs text-slate-500">
                  {tenant?.tagline || "Sign in to book, drive, or dispatch"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                onClick={() => setMode("password")}
                className={`rounded-lg py-2 cursor-pointer ${
                  mode === "password" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                }`}
              >
                <KeyRound className="mx-auto h-3.5 w-3.5 mb-0.5" /> Password
              </button>
              <button
                onClick={() => setMode("otp")}
                className={`rounded-lg py-2 cursor-pointer ${
                  mode === "otp" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                }`}
              >
                <Smartphone className="mx-auto h-3.5 w-3.5 mb-0.5" /> Mobile OTP
              </button>
              <button
                onClick={() => setMode("register")}
                className={`rounded-lg py-2 cursor-pointer ${
                  mode === "register" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                }`}
              >
                <UserPlus className="mx-auto h-3.5 w-3.5 mb-0.5" /> Sign Up
              </button>
            </div>

            {mode === "password" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePasswordLogin();
                }}
                className="space-y-3"
              >
                <div>
                  <label className="text-xs font-semibold text-slate-700">Email or Phone</label>
                  <Input
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="rider@velox.cab"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Password</label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            )}

            {mode === "otp" && (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Phone or Email</label>
                  <div className="flex gap-2">
                    <Input value={otpTarget} onChange={(e) => setOtpTarget(e.target.value)} />
                    <Button type="button" variant="outline" onClick={handleRequestOtp} disabled={loading}>
                      Send OTP
                    </Button>
                  </div>
                </div>
                {otpHint && (
                  <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                    Demo OTP sent: <b>{otpHint}</b>
                  </p>
                )}
                <div>
                  <label className="text-xs font-semibold text-slate-700">6-Digit OTP</label>
                  <Input
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                  />
                </div>
                <Button type="submit" variant="secondary" className="w-full" disabled={loading || !otpCode}>
                  Verify & Continue
                </Button>
              </form>
            )}

            {mode === "register" && (
              <form onSubmit={handleRegister} className="space-y-3">
                <Input
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  type="email"
                  placeholder="Email Address"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  required
                />
                <Input
                  placeholder="Phone (+14155550199)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <Select
                  value={registerRole}
                  onChange={(e) => setRegisterRole(e.target.value as "Passenger" | "Driver")}
                >
                  <option value="Passenger">Join as Passenger</option>
                  <option value="Driver">Join as Driver Partner</option>
                </Select>
                <Input
                  type="password"
                  placeholder="Create Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
                  Create Account
                </Button>
              </form>
            )}

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </p>
            )}
          </Card>

          {/* 1-Click Role Demo Launcher */}
          <Card className="md:col-span-5 p-5 space-y-3 bg-slate-900 text-white border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-bold">1-Click Multi-Role Demo</h2>
            </div>
            <p className="text-xs text-slate-400">
              Test every role experience & white-label brand instantly (Password: <code>Demo@1234</code>).
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  disabled={loading}
                  onClick={() => handlePasswordLogin(acc.email, "Demo@1234", acc.slug)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-xs hover:bg-white/10 transition cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-white">{acc.label}</p>
                    <p className="text-[11px] text-slate-400">{acc.email}</p>
                  </div>
                  <Badge tone="blue">{acc.role}</Badge>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
