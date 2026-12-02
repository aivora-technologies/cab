"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Radio, UserCheck, Car, Clock, CheckCircle2 } from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { LiveRideMap } from "@/components/map/LiveRideMap";
import { Badge, Button, Card, Select, Skeleton } from "@/components/ui/primitives";
import type { LiveDispatchBoard } from "@/types/api";

export function DispatcherExperience() {
  const queryClient = useQueryClient();
  const activeTab = useSessionStore((s) => s.activeTab);
  const [selectedDrivers, setSelectedDrivers] = useState<Record<string, string>>({});

  const { data: board, isLoading } = useQuery({
    queryKey: ["dispatch-board"],
    queryFn: () => apiFetch<LiveDispatchBoard>("/api/operations/dispatch-board"),
    refetchInterval: 5000,
  });

  const assignMutation = useMutation({
    mutationFn: ({ rideId, driverProfileId }: { rideId: string; driverProfileId: string }) =>
      apiFetch(`/api/rides/${rideId}/assign`, {
        method: "POST",
        body: JSON.stringify({ driverProfileId }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dispatch-board"] }),
  });

  if (isLoading || !board) {
    return (
      <div className="p-4 space-y-3">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const onlineDrivers = board.drivers.filter((d) => d.status === "OnlineAvailable");

  if (activeTab === "drivers") {
    return (
      <div className="space-y-4 p-4 pb-20">
        <h1 className="text-lg font-bold text-slate-900">Active Driver Fleet ({board.drivers.length})</h1>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {board.drivers.map((d) => (
            <Card key={d.driverProfileId} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-bold text-sm text-slate-900">{d.fullName}</p>
                <p className="truncate text-xs text-slate-500">
                  {d.vehicleDisplay || "No vehicle"} · {d.plateNumber || "—"}
                </p>
                <p className="text-[11px] text-slate-400">★ {d.ratingAverage} · {d.totalTrips} trips</p>
              </div>
              <Badge tone={d.status === "OnlineAvailable" ? "green" : d.status === "OnTrip" ? "amber" : "neutral"}>
                {d.status}
              </Badge>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "bookings" || activeTab === "trips") {
    const list = activeTab === "trips" ? board.activeTrips : [...board.unassignedQueue, ...board.scheduledTrips];
    return (
      <div className="space-y-4 p-4 pb-20">
        <h1 className="text-lg font-bold text-slate-900">
          {activeTab === "trips" ? "Active Trips in Progress" : "Bookings & Scheduled Queue"}
        </h1>
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((r) => (
            <Card key={r.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">{r.bookingReference} · {r.passengerName}</span>
                <Badge tone="blue">{r.status}</Badge>
              </div>
              <p className="text-xs text-slate-600">{r.pickupAddress} → {r.dropoffAddress}</p>
              <div className="flex justify-between text-xs font-semibold">
                <span>{r.driver ? `Driver: ${r.driver.fullName}` : "Unassigned"}</span>
                <span>{formatCurrency(r.estimatedFare, r.currencyCode)}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // --- LIVE DISPATCH CONSOLE ---
  return (
    <div className="grid h-full min-h-[calc(100dvh-7.5rem)] grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-7 relative min-h-[300px] lg:min-h-[600px]">
        <LiveRideMap
          drivers={board.drivers.map((d) => ({
            id: d.driverProfileId,
            name: d.fullName,
            lat: d.currentLat || 37.7749,
            lng: d.currentLng || -122.4194,
            vehicleType: d.vehicleType,
            status: d.status,
          }))}
          pickup={
            board.unassignedQueue[0]
              ? {
                  lat: board.unassignedQueue[0].pickupLat,
                  lng: board.unassignedQueue[0].pickupLng,
                  label: board.unassignedQueue[0].pickupAddress,
                }
              : null
          }
        />
        <div className="absolute top-3 left-3 z-10 flex gap-2">
          <Badge tone="green" className="bg-white/95 shadow-md py-1 px-3">
            <Radio className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
            {onlineDrivers.length} Available
          </Badge>
          <Badge tone="amber" className="bg-white/95 shadow-md py-1 px-3">
            <Car className="h-3.5 w-3.5" />
            {board.activeTrips.length} Active Trips
          </Badge>
        </div>
      </div>

      <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 bg-white p-4 space-y-4 overflow-y-auto pb-20">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Unassigned Dispatch Queue</h2>
          <Badge tone="red">{board.unassignedQueue.length} waiting</Badge>
        </div>

        {board.unassignedQueue.length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500">
            <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500 mb-1" />
            All immediate ride requests have been dispatched.
          </Card>
        ) : (
          board.unassignedQueue.map((ride) => (
            <Card key={ride.id} className="p-3.5 space-y-2.5 border-l-4 border-l-rose-500">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-900">{ride.bookingReference}</span>
                  <span className="ml-2 text-xs text-slate-500">{ride.passengerName}</span>
                </div>
                <span className="text-sm font-extrabold text-slate-900">
                  {formatCurrency(ride.estimatedFare, ride.currencyCode)}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {ride.pickupAddress} → {ride.dropoffAddress}
              </p>
              <div className="flex gap-2">
                <Select
                  value={selectedDrivers[ride.id] || onlineDrivers[0]?.driverProfileId || ""}
                  onChange={(e) =>
                    setSelectedDrivers((prev) => ({ ...prev, [ride.id]: e.target.value }))
                  }
                  className="h-9 text-xs"
                >
                  {onlineDrivers.length === 0 && <option value="">No online drivers</option>}
                  {onlineDrivers.map((d) => (
                    <option key={d.driverProfileId} value={d.driverProfileId}>
                      {d.fullName} ({d.vehicleType || "Cab"})
                    </option>
                  ))}
                </Select>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!onlineDrivers.length || assignMutation.isPending}
                  onClick={() =>
                    assignMutation.mutate({
                      rideId: ride.id,
                      driverProfileId:
                        selectedDrivers[ride.id] || onlineDrivers[0]?.driverProfileId,
                    })
                  }
                >
                  <UserCheck className="h-3.5 w-3.5" /> Assign
                </Button>
              </div>
            </Card>
          ))
        )}

        <div className="pt-2 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Live Active Trips ({board.activeTrips.length})
          </h3>
          {board.activeTrips.map((t) => (
            <Card key={t.id} className="p-3 flex items-center justify-between text-xs">
              <div className="min-w-0 pr-2">
                <p className="font-bold text-slate-900 truncate">
                  {t.bookingReference} · {t.driver?.fullName || "Driver"}
                </p>
                <p className="text-slate-500 truncate">{t.pickupAddress}</p>
              </div>
              <Badge tone="blue">{t.status}</Badge>
            </Card>
          ))}
          {board.scheduledTrips.length > 0 && (
            <div className="pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Scheduled ({board.scheduledTrips.length})
              </h3>
              {board.scheduledTrips.map((s) => (
                <Card key={s.id} className="p-3 flex items-center justify-between text-xs">
                  <span>{s.bookingReference} · {s.passengerName}</span>
                  <Badge tone="purple">
                    <Clock className="h-3 w-3" /> Scheduled
                  </Badge>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
