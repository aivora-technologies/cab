"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSessionStore } from "@/lib/store";
import { AppShell } from "@/components/shell/AppShell";
import { PassengerExperience } from "@/components/passenger/PassengerExperience";
import { DriverExperience } from "@/components/driver/DriverExperience";
import { DispatcherExperience } from "@/components/operations/DispatcherExperience";
import { FleetOwnerExperience } from "@/components/operations/FleetOwnerExperience";
import { TenantAdminExperience } from "@/components/admin/TenantAdminExperience";
import { SuperAdminExperience } from "@/components/platform/SuperAdminExperience";

export default function WorkspaceAppPage() {
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const accessToken = useSessionStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken || !user) {
      router.replace("/login");
    }
  }, [accessToken, user, router]);

  if (!accessToken || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-xs font-semibold text-slate-500">
        Loading your mobility workspace...
      </div>
    );
  }

  const renderRoleView = () => {
    switch (user.role) {
      case "Driver":
        return <DriverExperience />;
      case "Dispatcher":
        return <DispatcherExperience />;
      case "FleetOwner":
        return <FleetOwnerExperience />;
      case "TenantAdmin":
        return <TenantAdminExperience />;
      case "PlatformSuperAdmin":
        return <SuperAdminExperience />;
      case "Passenger":
      case "CorporateManager":
      default:
        return <PassengerExperience />;
    }
  };

  return <AppShell>{renderRoleView()}</AppShell>;
}
