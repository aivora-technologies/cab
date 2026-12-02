"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSessionStore } from "@/lib/store";
import { apiFetch } from "@/lib/api-client";
import type { TenantBranding } from "@/types/api";
import { useRideSignalR } from "@/lib/use-signalr";

function TenantThemeAndPwaSync({ children }: { children: React.ReactNode }) {
  const tenant = useSessionStore((s) => s.tenant);
  const tenantSlug = useSessionStore((s) => s.tenantSlug);
  const setTenantBranding = useSessionStore((s) => s.setTenantBranding);

  useRideSignalR();

  // Fetch public tenant branding on initial load or slug switch
  useEffect(() => {
    let active = true;
    apiFetch<TenantBranding>(`/api/tenants/branding?slug=${encodeURIComponent(tenantSlug)}`)
      .then((b) => {
        if (active) setTenantBranding(b);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tenantSlug, setTenantBranding]);

  // Inject white-label CSS variables dynamically
  useEffect(() => {
    if (!tenant) return;
    const root = document.documentElement;
    root.style.setProperty("--brand-primary", tenant.brandPrimaryColor || "#0F172A");
    root.style.setProperty("--brand-secondary", tenant.brandSecondaryColor || "#2563EB");
    root.style.setProperty("--brand-accent", tenant.brandAccentColor || "#10B981");
  }, [tenant]);

  // Register PWA Service Worker
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return <>{children}</>;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TenantThemeAndPwaSync>{children}</TenantThemeAndPwaSync>
    </QueryClientProvider>
  );
}
