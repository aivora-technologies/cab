"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Rocket, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { Button, Card, Input, Select } from "@/components/ui/primitives";
import type { AuthResponse, SubscriptionPlan } from "@/types/api";

const onboardSchema = z.object({
  companyName: z.string().min(2, "Company name required"),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
  adminFullName: z.string().min(2, "Admin name required"),
  adminEmail: z.string().email("Valid email required"),
  adminPhone: z.string().min(6, "Phone number required"),
  adminPassword: z.string().min(6, "At least 6 characters"),
  subscriptionPlanId: z.string().min(1, "Select a plan"),
  cityName: z.string().min(2),
  currencyCode: z.string().length(3),
  brandPrimaryColor: z.string(),
  brandSecondaryColor: z.string(),
  brandAccentColor: z.string(),
});

type OnboardFormValues = z.infer<typeof onboardSchema>;

function OnboardFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPlan = searchParams.get("planId") || "";
  const setSession = useSessionStore((s) => s.setSession);
  const [serverError, setServerError] = useState<string | null>(null);

  const { data: plans = [] } = useQuery({
    queryKey: ["saas-plans"],
    queryFn: () => apiFetch<SubscriptionPlan[]>("/api/saas/plans"),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OnboardFormValues>({
    resolver: zodResolver(onboardSchema),
    defaultValues: {
      companyName: "",
      slug: "",
      adminFullName: "",
      adminEmail: "",
      adminPhone: "+14155550150",
      adminPassword: "",
      subscriptionPlanId: preselectedPlan,
      cityName: "Austin",
      currencyCode: "USD",
      brandPrimaryColor: "#0F172A",
      brandSecondaryColor: "#2563EB",
      brandAccentColor: "#10B981",
    },
  });

  useEffect(() => {
    if (plans.length > 0 && !watch("subscriptionPlanId")) {
      const match = plans.find((p) => p.id === preselectedPlan) || plans[1] || plans[0];
      setValue("subscriptionPlanId", match.id);
    }
  }, [plans, preselectedPlan, setValue, watch]);

  const onSubmit = async (values: OnboardFormValues) => {
    setServerError(null);
    try {
      const auth = await apiFetch<AuthResponse>("/api/saas/onboard", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSession(auth);
      router.push("/app");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Onboarding failed.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Plans
        </Link>

        <Card className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Create Your White-Label Taxi Company
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Provision an isolated tenant workspace, mobile PWA branding, starter city, and pricing
              rules in one step.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">Company Name</label>
                <Input
                  placeholder="SwiftMetro Cabs"
                  {...register("companyName")}
                  onChange={(e) => {
                    register("companyName").onChange(e);
                    const generated = e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)/g, "");
                    setValue("slug", generated);
                  }}
                />
                {errors.companyName && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.companyName.message}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Workspace Slug</label>
                <Input placeholder="swiftmetro" {...register("slug")} />
                {errors.slug && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.slug.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">Subscription Plan</label>
                <Select {...register("subscriptionPlanId")}>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (${p.monthlyPrice}/mo)
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Launch City</label>
                  <Input {...register("cityName")} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Currency</label>
                  <Input maxLength={3} {...register("currencyCode")} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Primary</label>
                <input
                  type="color"
                  {...register("brandPrimaryColor")}
                  className="mt-1 h-8 w-full cursor-pointer rounded"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Secondary</label>
                <input
                  type="color"
                  {...register("brandSecondaryColor")}
                  className="mt-1 h-8 w-full cursor-pointer rounded"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Accent</label>
                <input
                  type="color"
                  {...register("brandAccentColor")}
                  className="mt-1 h-8 w-full cursor-pointer rounded"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">Owner Full Name</label>
                <Input placeholder="Jordan Taylor" {...register("adminFullName")} />
                {errors.adminFullName && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.adminFullName.message}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Phone Number</label>
                <Input {...register("adminPhone")} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Admin Email</label>
                <Input type="email" placeholder="founder@swiftmetro.cab" {...register("adminEmail")} />
                {errors.adminEmail && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.adminEmail.message}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <Input type="password" placeholder="Min 6 chars" {...register("adminPassword")} />
                {errors.adminPassword && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.adminPassword.message}</p>
                )}
              </div>
            </div>

            {serverError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {serverError}
              </p>
            )}

            <Button type="submit" variant="secondary" size="lg" className="w-full" disabled={isSubmitting}>
              <Rocket className="h-4 w-4" />
              {isSubmitting ? "Provisioning Tenant..." : "Provision & Launch My Platform"}
            </Button>
          </form>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Includes instant Passenger PWA, Driver App, Fleet Portal & Live Dispatch Console
          </p>
        </Card>
      </div>
    </div>
  );
}

export default function OnboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading onboarding...</div>}>
      <OnboardFormInner />
    </Suspense>
  );
}
