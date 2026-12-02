"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Power,
  MapPin,
  Navigation,
  Wallet,
  Star,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Smartphone,
  Monitor,
  Sparkles,
} from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { LiveRideMap } from "@/components/map/LiveRideMap";
import { Badge, Button, Card, Input, Skeleton } from "@/components/ui/primitives";
import type { DriverDashboard, RideBooking } from "@/types/api";

export function DriverExperience() {
  const queryClient = useQueryClient();
  const activeTab = useSessionStore((s) => s.activeTab);
  const tenant = useSessionStore((s) => s.tenant);
  const user = useSessionStore((s) => s.user);
  const viewModePreference = useSessionStore((s) => s.viewModePreference);
  const setViewModePreference = useSessionStore((s) => s.setViewModePreference);

  const [otpInput, setOtpInput] = useState("");
  const [statusError, setStatusError] = useState<string | null>(null);

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["driver-dashboard"],
    queryFn: () => apiFetch<DriverDashboard>("/api/operations/driver/dashboard"),
    refetchInterval: 6000,
  });

  const { data: myTrips = [] } = useQuery({
    queryKey: ["my-rides"],
    queryFn: () => apiFetch<RideBooking[]>("/api/rides/my"),
  });

  const toggleOnlineMutation = useMutation({
    mutationFn: (isOnline: boolean) =>
      apiFetch("/api/operations/driver/online", {
        method: "POST",
        body: JSON.stringify({ isOnline }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver-dashboard"] }),
  });

  const acceptRideMutation = useMutation({
    mutationFn: (rideId: string) =>
      apiFetch(`/api/rides/${rideId}/assign`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driver-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["my-rides"] });
    },
  });

  const transitionMutation = useMutation({
    mutationFn: ({
      rideId,
      newStatus,
      startOtp,
    }: {
      rideId: string;
      newStatus: string;
      startOtp?: string;
    }) =>
      apiFetch(`/api/rides/${rideId}/status`, {
        method: "PUT",
        body: JSON.stringify({ newStatus, startOtp }),
      }),
    onSuccess: () => {
      setStatusError(null);
      setOtpInput("");
      queryClient.invalidateQueries({ queryKey: ["driver-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["my-rides"] });
    },
    onError: (e: Error) => setStatusError(e.message),
  });

  if (isLoading || !dashboard) {
    return (
      <div className="p-4 space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const profile = dashboard.profile;
  const isOnline = profile.status !== "Offline";
  const activeRide = dashboard.activeRide;
  const currency = tenant?.currencyCode || "USD";

  // --- EARNINGS TAB ---
  if (activeTab === "earnings") {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-4 pb-20">
        <div className="grid grid-cols-3 gap-2.5">
          <Card className="p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Wallet</p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              {formatCurrency(profile.walletBalance, currency)}
            </p>
          </Card>
          <Card className="p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Today</p>
            <p className="mt-1 text-lg font-extrabold text-emerald-600">
              {formatCurrency(dashboard.todayEarnings, currency)}
            </p>
          </Card>
          <Card className="p-3.5">
            <p className="text-[11px] font-medium text-slate-500">7 Days</p>
            <p className="mt-1 text-lg font-extrabold text-blue-600">
              {formatCurrency(dashboard.weekEarnings, currency)}
            </p>
          </Card>
        </div>

        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Payout & Trip Ledger</h2>
            <Badge tone="green">Instant Payout Ready</Badge>
          </div>
          {dashboard.recentLedger.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">Complete trips to view payouts.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {dashboard.recentLedger.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">{entry.description}</p>
                    <p className="text-[11px] text-slate-400">
                      {new Date(entry.createdAtUtc).toLocaleString()}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-600">
                    +{formatCurrency(entry.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  // --- TRIPS / HISTORY TAB ---
  if (activeTab === "trips" || activeTab === "history") {
    const list =
      activeTab === "history"
        ? myTrips.filter((t) => t.status === "Completed" || t.status.startsWith("Cancelled"))
        : myTrips;
    return (
      <div className="mx-auto max-w-3xl space-y-3 p-4 pb-20">
        <h1 className="text-lg font-bold text-slate-900">
          {activeTab === "history" ? "Completed Trip History" : "Assigned & Open Trips"}
        </h1>
        {list.map((r) => (
          <Card key={r.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">{r.bookingReference} · {r.passengerName}</span>
              <Badge tone={r.status === "Completed" ? "green" : "blue"}>{r.status}</Badge>
            </div>
            <p className="text-xs text-slate-600">
              {r.pickupAddress} → {r.dropoffAddress}
            </p>
            <div className="flex justify-between text-xs font-semibold">
              <span>{r.estimatedDistanceKm} km</span>
              <span>{formatCurrency(r.finalFare ?? r.estimatedFare, r.currencyCode)}</span>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // --- PROFILE TAB ---
  if (activeTab === "profile") {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4 pb-20">
        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">{user?.fullName}</h2>
              <p className="text-xs text-slate-500">
                License: {profile.licenseNumber} · {profile.vehicleDisplay || "Unassigned"} (
                {profile.plateNumber || "—"})
              </p>
            </div>
            <Badge tone="amber">★ {profile.ratingAverage}</Badge>
          </div>
          <p className="text-xs text-slate-600">{profile.totalTrips} lifetime trips completed</p>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Mobile / Web Mode Switcher</h3>
          <div className="grid grid-cols-3 gap-2">
            {(["auto", "mobile", "web"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setViewModePreference(m);
                  apiFetch("/api/auth/view-mode", {
                    method: "PUT",
                    body: JSON.stringify({ preferredViewMode: m }),
                  }).catch(() => {});
                }}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-semibold capitalize cursor-pointer ${
                  viewModePreference === m
                    ? "border-[var(--brand-secondary)] bg-[var(--brand-secondary)]/10 text-[var(--brand-secondary)]"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                {m === "mobile" ? <Smartphone className="h-4 w-4" /> : m === "web" ? <Monitor className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                {m}
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // --- HOME TAB: LIVE DRIVER MAP + GO ONLINE + ACTIVE TRIP / INCOMING QUEUE ---
  return (
    <div className="relative flex h-full min-h-[calc(100dvh-7.5rem)] w-full flex-col md:flex-row">
      <div className="relative flex-1 min-h-[280px] md:min-h-[600px]">
        <LiveRideMap
          center={[profile.currentLat || 37.7749, profile.currentLng || -122.4194]}
          pickup={
            activeRide
              ? { lat: activeRide.pickupLat, lng: activeRide.pickupLng, label: activeRide.pickupAddress }
              : null
          }
          dropoff={
            activeRide
              ? { lat: activeRide.dropoffLat, lng: activeRide.dropoffLng, label: activeRide.dropoffAddress }
              : null
          }
          drivers={[
            {
              id: profile.driverProfileId,
              name: `${profile.fullName} (You)`,
              lat: profile.currentLat || 37.7749,
              lng: profile.currentLng || -122.4194,
              vehicleType: profile.vehicleType,
              status: profile.status,
            },
          ]}
        />

        {/* Top Go Online / Offline Toggle Floating Pill */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between">
          <div className="rounded-full bg-white/95 px-3.5 py-2 shadow-lg flex items-center gap-2 text-xs font-bold">
            <Wallet className="h-4 w-4 text-emerald-600" />
            <span>{formatCurrency(dashboard.todayEarnings, currency)} today</span>
          </div>

          <button
            onClick={() => toggleOnlineMutation.mutate(!isOnline)}
            disabled={toggleOnlineMutation.isPending || profile.status === "OnTrip"}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white shadow-lg transition-all cursor-pointer ${
              isOnline ? "bg-emerald-600" : "bg-slate-900"
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {profile.status === "OnTrip"
              ? "On Active Trip"
              : isOnline
              ? "Online · Accepting"
              : "Go Online"}
          </button>
        </div>
      </div>

      {/* Driver Action Bottom Sheet / Side Panel */}
      <div className="z-20 w-full md:w-[420px] shrink-0 rounded-t-3xl md:rounded-none border-t md:border-t-0 md:border-l border-slate-200 bg-white p-4 space-y-4 max-h-[65dvh] md:max-h-none overflow-y-auto shadow-[0_-12px_36px_rgba(15,23,42,0.12)] md:shadow-none">
        {activeRide ? (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <Badge tone="amber">{activeRide.status}</Badge>
                <h2 className="mt-1 text-base font-bold text-slate-900">
                  {activeRide.passengerName}
                </h2>
                <p className="text-xs text-slate-500">{activeRide.bookingReference} · {activeRide.passengerPhone}</p>
              </div>
              <div className="text-right">
                <p className="text-base font-extrabold text-slate-900">
                  {formatCurrency(activeRide.estimatedFare, activeRide.currencyCode)}
                </p>
                <p className="text-[11px] text-slate-500">{activeRide.paymentMethod}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium text-slate-800">{activeRide.pickupAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <Navigation className="h-3.5 w-3.5 text-slate-900 shrink-0" />
                <span className="font-medium text-slate-800">{activeRide.dropoffAddress}</span>
              </div>
            </div>

            {statusError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {statusError}
              </p>
            )}

            {(activeRide.status === "DriverAssigned" || activeRide.status === "DriverArriving") && (
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={() =>
                  transitionMutation.mutate({ rideId: activeRide.id, newStatus: "DriverArrived" })
                }
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
                Mark Arrived at Pickup
              </Button>
            )}

            {activeRide.status === "DriverArrived" && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Enter Passenger 4-Digit Start OTP (Hint: {activeRide.startOtp})
                </label>
                <div className="flex gap-2">
                  <Input
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="4-digit PIN"
                    maxLength={4}
                    className="text-center font-bold tracking-widest"
                  />
                  <Button
                    variant="accent"
                    onClick={() =>
                      transitionMutation.mutate({
                        rideId: activeRide.id,
                        newStatus: "InProgress",
                        startOtp: otpInput,
                      })
                    }
                  >
                    <ShieldCheck className="h-4 w-4" /> Start Trip
                  </Button>
                </div>
              </div>
            )}

            {activeRide.status === "InProgress" && (
              <Button
                variant="accent"
                size="lg"
                className="w-full"
                onClick={() =>
                  transitionMutation.mutate({ rideId: activeRide.id, newStatus: "Completed" })
                }
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
                Complete Trip & Collect {formatCurrency(activeRide.estimatedFare, activeRide.currencyCode)}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Nearby Ride Requests</h2>
              <Badge tone={isOnline ? "green" : "neutral"}>
                {dashboard.incomingRequests.length} open
              </Badge>
            </div>

            {!isOnline && (
              <div className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-800">
                You are currently Offline. Tap <b>Go Online</b> to receive automatic dispatch pings.
              </div>
            )}

            {dashboard.incomingRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                <Clock className="mx-auto h-7 w-7 text-slate-300 mb-1.5" />
                Waiting for new passenger requests in your zone...
              </div>
            ) : (
              dashboard.incomingRequests.map((req) => (
                <Card key={req.id} className="p-3.5 space-y-2.5 border-l-4 border-l-[var(--brand-secondary)]">
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge tone="blue">{req.category} · {req.vehicleType}</Badge>
                      <p className="mt-1 text-xs font-bold text-slate-900">{req.passengerName}</p>
                    </div>
                    <p className="text-base font-extrabold text-slate-900">
                      {formatCurrency(req.estimatedFare, req.currencyCode)}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">
                    {req.pickupAddress} → {req.dropoffAddress}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    disabled={acceptRideMutation.isPending}
                    onClick={() => acceptRideMutation.mutate(req.id)}
                  >
                    Accept Ride ({req.estimatedDistanceKm} km)
                  </Button>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
