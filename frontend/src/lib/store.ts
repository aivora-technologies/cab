"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthResponse, TenantBranding, UserProfile, ViewModePreference } from "@/types/api";

interface AppSessionState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  tenant: TenantBranding | null;
  tenantSlug: string;
  viewModePreference: ViewModePreference;
  activeTab: string;
  setSession: (auth: AuthResponse) => void;
  setTenantBranding: (tenant: TenantBranding) => void;
  setTenantSlug: (slug: string) => void;
  setViewModePreference: (mode: ViewModePreference) => void;
  setActiveTab: (tab: string) => void;
  logout: () => void;
}

export const useSessionStore = create<AppSessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      tenant: null,
      tenantSlug: "velox",
      viewModePreference: "auto",
      activeTab: "home",

      setSession: (auth) =>
        set({
          accessToken: auth.accessToken,
          refreshToken: auth.refreshToken,
          user: auth.user,
          tenant: auth.tenant ?? null,
          tenantSlug: auth.tenant?.slug ?? "velox",
          viewModePreference: auth.user.preferredViewMode ?? "auto",
          activeTab: "home",
        }),

      setTenantBranding: (tenant) =>
        set({ tenant, tenantSlug: tenant.slug }),

      setTenantSlug: (tenantSlug) => set({ tenantSlug }),

      setViewModePreference: (viewModePreference) =>
        set((state) => ({
          viewModePreference,
          user: state.user ? { ...state.user, preferredViewMode: viewModePreference } : null,
        })),

      setActiveTab: (activeTab) => set({ activeTab }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          activeTab: "home",
        }),
    }),
    {
      name: "ridecloud-session-v1",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        tenant: state.tenant,
        tenantSlug: state.tenantSlug,
        viewModePreference: state.viewModePreference,
      }),
    }
  )
);
