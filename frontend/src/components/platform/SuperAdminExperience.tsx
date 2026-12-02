"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2, DollarSign, Car, Users, ExternalLink } from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { Badge, Button, Card, Skeleton } from "@/components/ui/primitives";
import type { PlatformOverview, SubscriptionPlan } from "@/types/api";

export function SuperAdminExperience() {
  const activeTab = useSessionStore((s) => s.activeTab);
  const setTenantSlug = useSessionStore((s) => s.setTenantSlug);

  const { data: overview, isLoading } = useQuery({
    queryKey: ["platform-overview"],
    queryFn: () => apiFetch<PlatformOverview>("/api/saas/overview"),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ["saas-plans"],
    queryFn: () => apiFetch<SubscriptionPlan[]>("/api/saas/plans"),
  });

  if (isLoading || !overview) {
    return (
      <div className="p-4 space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (activeTab === "plans") {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-4 pb-20">
        <h1 className="text-xl font-bold text-slate-900">SaaS Subscription Tiers</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <Card key={p.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">{p.name}</h2>
                <Badge tone="blue">{p.tier}</Badge>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">
                ${p.monthlyPrice}
                <span className="text-xs font-normal text-slate-500">/mo</span>
              </p>
              <p className="text-xs text-slate-600">{p.description}</p>
              <div className="border-t border-slate-100 pt-2 text-xs space-y-1 text-slate-600">
                <p>Max Drivers: <b>{p.maxDrivers}</b> · Cities: <b>{p.maxCities}</b></p>
                <p>Take Rate: <b>{p.platformCommissionPercent}%</b></p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 pb-20">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">
          RideCloud Platform Owner Console
        </h1>
        <p className="text-xs text-slate-500">
          Multi-tenant SaaS revenue, onboarded taxi companies, and global mobility volume
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5" /> Active Tenants
          </p>
          <p className="mt-1 text-2xl font-extrabold">
            {overview.activeTenants} / {overview.totalTenants}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5" /> SaaS MRR
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {formatCurrency(overview.monthlyRecurringRevenue)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Car className="h-3.5 w-3.5" /> Total Platform Rides
          </p>
          <p className="mt-1 text-2xl font-extrabold">{overview.totalRidesAcrossPlatform}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> Global Drivers
          </p>
          <p className="mt-1 text-2xl font-extrabold">{overview.totalDriversAcrossPlatform}</p>
        </Card>
      </div>

      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Onboarded White-Label Tenants</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-3">Company</th>
                <th className="py-2 pr-3">Slug</th>
                <th className="py-2 pr-3">Plan</th>
                <th className="py-2 pr-3">MRR</th>
                <th className="py-2 pr-3">Drivers / Vehicles</th>
                <th className="py-2 pr-3">Gross Ride Vol</th>
                <th className="py-2">Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.tenants.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 pr-3 font-bold text-slate-900">{t.name}</td>
                  <td className="py-3 pr-3 font-mono text-slate-600">{t.slug}</td>
                  <td className="py-3 pr-3">
                    <Badge tone="blue">{t.planName}</Badge>
                  </td>
                  <td className="py-3 pr-3 font-semibold">${t.monthlyPrice}/mo</td>
                  <td className="py-3 pr-3">{t.driverCount} / {t.vehicleCount}</td>
                  <td className="py-3 pr-3 font-semibold text-emerald-700">
                    {formatCurrency(t.grossRevenue)} ({t.rideCount} rides)
                  </td>
                  <td className="py-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setTenantSlug(t.slug)}
                    >
                      <ExternalLink className="h-3 w-3" /> Load Brand
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
