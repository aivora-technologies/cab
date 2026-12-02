"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Palette,
  DollarSign,
  Tag,
  TrendingUp,
  Car,
  Users,
  Check,
  ShieldAlert,
  Plus,
} from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { DispatcherExperience } from "@/components/operations/DispatcherExperience";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import type { PricingRule, PromoCodeItem, TenantAnalytics, TenantBranding } from "@/types/api";

const ALL_CATEGORIES = [
  "City",
  "Airport",
  "Outstation",
  "HourlyRental",
  "Scheduled",
  "Corporate",
  "Premium",
  "Bike",
  "AutoRickshaw",
];

export function TenantAdminExperience() {
  const queryClient = useQueryClient();
  const activeTab = useSessionStore((s) => s.activeTab);
  const tenant = useSessionStore((s) => s.tenant);
  const setTenantBranding = useSessionStore((s) => s.setTenantBranding);

  const [brandForm, setBrandForm] = useState({
    appDisplayName: tenant?.appDisplayName || "",
    tagline: tenant?.tagline || "",
    brandPrimaryColor: tenant?.brandPrimaryColor || "#0F172A",
    brandSecondaryColor: tenant?.brandSecondaryColor || "#2563EB",
    brandAccentColor: tenant?.brandAccentColor || "#10B981",
    customDomain: tenant?.customDomain || "",
    supportEmail: tenant?.supportEmail || "",
    supportPhone: tenant?.supportPhone || "",
    currencyCode: tenant?.currencyCode || "USD",
    defaultCommissionPercent: tenant?.defaultCommissionPercent ?? 15,
    autoDispatchEnabled: tenant?.autoDispatchEnabled ?? true,
    enabledRideCategories: tenant?.enabledRideCategories || ALL_CATEGORIES,
  });

  const [promoForm, setPromoForm] = useState({
    code: "",
    title: "",
    description: "",
    discountType: "Percentage",
    discountValue: 20,
    maxDiscountAmount: 10,
    minFareAmount: 5,
  });

  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (tenant) {
      setBrandForm({
        appDisplayName: tenant.appDisplayName,
        tagline: tenant.tagline,
        brandPrimaryColor: tenant.brandPrimaryColor,
        brandSecondaryColor: tenant.brandSecondaryColor,
        brandAccentColor: tenant.brandAccentColor,
        customDomain: tenant.customDomain || "",
        supportEmail: tenant.supportEmail,
        supportPhone: tenant.supportPhone,
        currencyCode: tenant.currencyCode,
        defaultCommissionPercent: tenant.defaultCommissionPercent,
        autoDispatchEnabled: tenant.autoDispatchEnabled,
        enabledRideCategories: tenant.enabledRideCategories,
      });
    }
  }, [tenant]);

  const { data: analytics } = useQuery({
    queryKey: ["tenant-analytics"],
    queryFn: () => apiFetch<TenantAnalytics>("/api/tenants/analytics"),
  });

  const { data: pricingRules = [] } = useQuery({
    queryKey: ["pricing-rules"],
    queryFn: () => apiFetch<PricingRule[]>("/api/operations/pricing-rules"),
  });

  const { data: promos = [] } = useQuery({
    queryKey: ["promos"],
    queryFn: () => apiFetch<PromoCodeItem[]>("/api/operations/promos"),
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ["audit-logs"],
    queryFn: () =>
      apiFetch<{ id: string; action: string; entityName: string; detailsJson: string; createdAtUtc: string }[]>(
        "/api/operations/audit-logs"
      ),
    enabled: activeTab === "reports" || activeTab === "more",
  });

  const saveBrandingMutation = useMutation({
    mutationFn: () =>
      apiFetch<TenantBranding>("/api/tenants/branding", {
        method: "PUT",
        body: JSON.stringify(brandForm),
      }),
    onSuccess: (updated) => {
      setTenantBranding(updated);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    },
  });

  const updateRuleMutation = useMutation({
    mutationFn: (rule: PricingRule) =>
      apiFetch("/api/operations/pricing-rules", {
        method: "POST",
        body: JSON.stringify({
          id: rule.id,
          rideCategory: rule.rideCategory,
          vehicleType: rule.vehicleType,
          displayName: rule.displayName,
          description: rule.description,
          baseFare: rule.baseFare,
          perKmRate: rule.perKmRate,
          perMinuteRate: rule.perMinuteRate,
          minimumFare: rule.minimumFare,
          seatCapacity: rule.seatCapacity,
          isEnabled: !rule.isEnabled,
        }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pricing-rules"] }),
  });

  const createPromoMutation = useMutation({
    mutationFn: () =>
      apiFetch("/api/operations/promos", {
        method: "POST",
        body: JSON.stringify(promoForm),
      }),
    onSuccess: () => {
      setPromoForm({ ...promoForm, code: "", title: "", description: "" });
      queryClient.invalidateQueries({ queryKey: ["promos"] });
    },
  });

  if (activeTab === "operations") {
    return <DispatcherExperience />;
  }

  if (activeTab === "management") {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-4 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              White-Label Brand & Pricing Studio
            </h1>
            <p className="text-xs text-slate-500">
              Customize your passenger & driver PWA colors, services, and fare rules in real time
            </p>
          </div>
          {savedNotice && (
            <Badge tone="green" className="py-1 px-3">
              <Check className="h-3.5 w-3.5" /> Brand Live Updated!
            </Badge>
          )}
        </div>

        {/* White-Label Branding Card */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Palette className="h-4 w-4 text-[var(--brand-secondary)]" />
            Brand Identity & Theme
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">App Display Name</label>
              <Input
                value={brandForm.appDisplayName}
                onChange={(e) => setBrandForm({ ...brandForm, appDisplayName: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Tagline</label>
              <Input
                value={brandForm.tagline}
                onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Custom Domain</label>
              <Input
                value={brandForm.customDomain}
                placeholder="ride.yourcabcompany.com"
                onChange={(e) => setBrandForm({ ...brandForm, customDomain: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-600">Currency</label>
                <Input
                  value={brandForm.currencyCode}
                  onChange={(e) => setBrandForm({ ...brandForm, currencyCode: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Commission %</label>
                <Input
                  type="number"
                  value={brandForm.defaultCommissionPercent}
                  onChange={(e) =>
                    setBrandForm({ ...brandForm, defaultCommissionPercent: Number(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { key: "brandPrimaryColor", label: "Primary Color" },
              { key: "brandSecondaryColor", label: "Secondary / CTA" },
              { key: "brandAccentColor", label: "Accent / Live" },
            ].map((c) => (
              <div key={c.key} className="rounded-xl border border-slate-200 p-2.5">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {c.label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandForm[c.key as keyof typeof brandForm] as string}
                    onChange={(e) => setBrandForm({ ...brandForm, [c.key]: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span className="text-xs font-mono text-slate-700">
                    {brandForm[c.key as keyof typeof brandForm] as string}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Enabled Ride Verticals (Bike & Auto-Rickshaw toggleable per tenant)
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => {
                const enabled = brandForm.enabledRideCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      const next = enabled
                        ? brandForm.enabledRideCategories.filter((x) => x !== cat)
                        : [...brandForm.enabledRideCategories, cat];
                      setBrandForm({ ...brandForm, enabledRideCategories: next });
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      enabled
                        ? "bg-[var(--brand-secondary)] text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {enabled ? "✓ " : "+ "}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={brandForm.autoDispatchEnabled}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, autoDispatchEnabled: e.target.checked })
                }
              />
              Enable Automatic Nearest-Driver Dispatch
            </label>
            <Button
              variant="secondary"
              disabled={saveBrandingMutation.isPending}
              onClick={() => saveBrandingMutation.mutate()}
            >
              Save White-Label Settings
            </Button>
          </div>
        </Card>

        {/* Pricing Rules */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <DollarSign className="h-4 w-4 text-emerald-600" />
            Pricing Rules & Vehicle Classes
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Service</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Base</th>
                  <th className="py-2 pr-3">Per Km</th>
                  <th className="py-2 pr-3">Min Fare</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pricingRules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">{rule.displayName}</td>
                    <td className="py-2.5 pr-3">{rule.rideCategory} · {rule.vehicleType}</td>
                    <td className="py-2.5 pr-3">{formatCurrency(rule.baseFare, tenant?.currencyCode)}</td>
                    <td className="py-2.5 pr-3">{formatCurrency(rule.perKmRate, tenant?.currencyCode)}</td>
                    <td className="py-2.5 pr-3">{formatCurrency(rule.minimumFare, tenant?.currencyCode)}</td>
                    <td className="py-2.5">
                      <button
                        onClick={() => updateRuleMutation.mutate(rule)}
                        className="cursor-pointer"
                      >
                        <Badge tone={rule.isEnabled ? "green" : "neutral"}>
                          {rule.isEnabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Promo Codes */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Tag className="h-4 w-4 text-violet-600" />
            Promotional Campaigns ({promos.length})
          </div>
          <div className="grid gap-2 sm:grid-cols-4">
            <Input
              placeholder="CODE (e.g. SAVE25)"
              value={promoForm.code}
              onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })}
            />
            <Input
              placeholder="Title"
              value={promoForm.title}
              onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })}
            />
            <Select
              value={promoForm.discountType}
              onChange={(e) => setPromoForm({ ...promoForm, discountType: e.target.value })}
            >
              <option value="Percentage">% Discount</option>
              <option value="FixedAmount">Fixed Amount</option>
            </Select>
            <Button
              variant="secondary"
              disabled={!promoForm.code || !promoForm.title}
              onClick={() => createPromoMutation.mutate()}
            >
              <Plus className="h-4 w-4" /> Launch Promo
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (activeTab === "reports" || activeTab === "more") {
    return (
      <div className="mx-auto max-w-5xl space-y-5 p-4 pb-20">
        <h1 className="text-xl font-bold text-slate-900">Business Reports & Audit Trail</h1>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Revenue by Ride Vertical</h2>
            {(analytics?.categoryBreakdown || []).map((c) => (
              <div key={c.category} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
                <span className="font-semibold text-slate-800">{c.category}</span>
                <span>
                  {c.count} rides ·{" "}
                  <b className="text-emerald-700">
                    {formatCurrency(c.revenue, tenant?.currencyCode)}
                  </b>
                </span>
              </div>
            ))}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-slate-600" /> Security & Audit Logs
            </h2>
            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{log.action}</span>
                    <span className="text-slate-400">
                      {new Date(log.createdAtUtc).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{log.detailsJson}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // --- DASHBOARD HOME ---
  const maxTrend = Math.max(1, ...(analytics?.dailyTrend.map((d) => d.rides) || [1]));

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {tenant?.appDisplayName} Operations Overview
          </h1>
          <p className="text-xs text-slate-500">
            Plan: {tenant?.subscriptionTierName} · Commission {tenant?.defaultCommissionPercent}%
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => useSessionStore.getState().setActiveTab("management")}
        >
          <Palette className="h-3.5 w-3.5" /> Customize White-Label
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" /> Gross Revenue
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {formatCurrency(analytics?.grossRevenue ?? 0, tenant?.currencyCode)}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
            Net Commission: {formatCurrency(analytics?.commissionEarned ?? 0, tenant?.currencyCode)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Car className="h-3.5 w-3.5" /> Total / Active Rides
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {analytics?.totalRides ?? 0}{" "}
            <span className="text-sm font-semibold text-blue-600">
              ({analytics?.activeRides ?? 0} live)
            </span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {analytics?.completedRides ?? 0} completed
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> Online Drivers
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {analytics?.onlineDrivers ?? 0} / {analytics?.totalDrivers ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {analytics?.totalVehicles ?? 0} registered vehicles
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Service Rating</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">
            ★ {analytics?.avgRating ?? 4.9}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Rider satisfaction score</p>
        </Card>
      </div>

      {/* 7-Day Volume Bar Chart */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900">7-Day Ride Volume Trend</h2>
        <div className="flex h-36 items-end gap-3 pt-4">
          {(analytics?.dailyTrend || []).map((d) => (
            <div key={d.dateLabel} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-600">{d.rides}</span>
              <div
                className="w-full max-w-10 rounded-t-xl transition-all"
                style={{
                  height: `${Math.max(10, (d.rides / maxTrend) * 90)}px`,
                  backgroundColor: "var(--brand-secondary)",
                }}
              />
              <span className="text-[10px] text-slate-400">{d.dateLabel}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
