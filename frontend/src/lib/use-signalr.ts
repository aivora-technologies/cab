"use client";

import { useEffect } from "react";
import * as signalR from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { API_BASE_URL } from "./api-client";
import { useSessionStore } from "./store";

export function useRideSignalR() {
  const queryClient = useQueryClient();
  const accessToken = useSessionStore((s) => s.accessToken);
  const tenantId = useSessionStore((s) => s.tenant?.tenantId);

  useEffect(() => {
    if (!accessToken || !tenantId || accessToken.startsWith("demo-token-")) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/dispatch`, {
        accessTokenFactory: () => useSessionStore.getState().accessToken || "",
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.None)
      .build();

    const invalidateAll = () => {
      queryClient.invalidateQueries({ queryKey: ["my-rides"] });
      queryClient.invalidateQueries({ queryKey: ["driver-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["dispatch-board"] });
      queryClient.invalidateQueries({ queryKey: ["tenant-analytics"] });
    };

    connection.on("RideCreated", invalidateAll);
    connection.on("RideUpdated", invalidateAll);
    connection.on("DriverLocationUpdated", () => {
      queryClient.invalidateQueries({ queryKey: ["dispatch-board"] });
      queryClient.invalidateQueries({ queryKey: ["my-rides"] });
    });

    connection
      .start()
      .then(() => connection.invoke("JoinTenantRoom", tenantId))
      .catch(() => {
        // Silent fallback to TanStack Query polling when SignalR backend is offline
      });

    return () => {
      connection.stop().catch(() => {});
    };
  }, [accessToken, tenantId, queryClient]);
}
