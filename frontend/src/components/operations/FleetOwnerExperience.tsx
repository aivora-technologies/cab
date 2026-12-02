"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Car, Plus, Users, BarChart3 } from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api-client";
import { useSessionStore } from "@/lib/store";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import type { DriverSummary, RideBooking, TenantAnalytics, VehicleItem } from "@/types/api";

export function FleetOwnerExperience() {
  const queryClient = useQueryClient();
  const activeTab = useSessionStore((s) => s.activeTab);
  const tenant = useSessionStore((s) => s.tenant);

  const [vehForm, setVehForm] = useState({
    vehicleType: "Sedan",
    make: "",
    model: "",
    year: 2025,
    color: "Silver",
    plateNumber: "",
    seats: 4,
  });
  const [drvForm, setDrvForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    licenseNumber: "",
    password: "Demo@1234",
  });

  const { data: drivers = [] } = useQuery({
    queryKey: ["fleet-drivers"],
    queryFn: () => apiFetch<DriverSummary[]>("/api/operations/drivers"),
  });

  const { data: vehicles = [] } = useQuery({
    queryKey: ["fleet-vehicles"],
    queryFn: () => apiFetch<VehicleItem[]>("/api/operations/vehicles"),
  });

  const { data: rides = [] } = useQuery({
    queryKey: ["my-rides"],
    queryFn: () => apiFetch<RideBooking[]>("/api/rides/my"),
  });

  const { data: analytics } = useQuery({
    queryKey: ["tenant-analytics"],
    queryFn: () => apiFetch<TenantAnalytics>("/api/tenants/analytics"),
  });

  const addVehicle = useMutation({
    mutationFn: () =>
      apiFetch("/api/operations/vehicles", {
        method: "POST",
        body: JSON.stringify(vehForm),
      }),
    onSuccess: () => {
      setVehForm({ ...vehForm, make: "", model: "", plateNumber: "" });
      queryClient.invalidateQueries({ queryKey: ["fleet-vehicles"] });
    },
  });

  const addDriver = useMutation({
    mutationFn: () =>
      apiFetch("/api/operations/drivers", {
        method: "POST",
        body: JSON.stringify(drvForm),
      }),
    onSuccess: () => {
      setDrvForm({ ...drvForm, fullName: "", email: "", phoneNumber: "", licenseNumber: "" });
      queryClient.invalidateQueries({ queryKey: ["fleet-drivers"] });
    },
  });

  if (activeTab === "drivers") {
    return (
      <div className="space-y-4 p-4 pb-20">
        <h1 className="text-lg font-bold text-slate-900">Fleet Drivers</h1>
        <Card className="p-4 space-y-3">
          <h2 className="text-sm font-bold">Onboard New Driver</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              placeholder="Full Name"
              value={drvForm.fullName}
              onChange={(e) => setDrvForm({ ...drvForm, fullName: e.target.value })}
            />
            <Input
              placeholder="Email"
              value={drvForm.email}
              onChange={(e) => setDrvForm({ ...drvForm, email: e.target.value })}
            />
            <Input
              placeholder="Phone"
              value={drvForm.phoneNumber}
              onChange={(e) => setDrvForm({ ...drvForm, phoneNumber: e.target.value })}
            />
            <Input
              placeholder="License No."
              value={drvForm.licenseNumber}
              onChange={(e) => setDrvForm({ ...drvForm, licenseNumber: e.target.value })}
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={!drvForm.fullName || !drvForm.email || addDriver.isPending}
            onClick={() => addDriver.mutate()}
          >
            <Plus className="h-4 w-4" /> Add Driver Partner
          </Button>
        </Card>

        <div className="grid gap-3 md:grid-cols-2">
          {drivers.map((d) => (
            <Card key={d.driverProfileId} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-900">{d.fullName}</p>
                <p className="text-xs text-slate-500">
                  {d.licenseNumber} · {d.vehicleDisplay || "Unassigned"}
                </p>
                <p className="text-xs text-emerald-700 font-semibold mt-1">
                  Wallet: {formatCurrency(d.walletBalance, tenant?.currencyCode)}
                </p>
              </div>
              <Badge tone={d.status === "OnlineAvailable" ? "green" : "neutral"}>{d.status}</Badge>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "vehicles") {
    return (
      <div className="space-y-4 p-4 pb-20">
        <h1 className="text-lg font-bold text-slate-900">Fleet Vehicles</h1>
        <Card className="p-4 space-y-3">
          <h2 className="text-sm font-bold">Register Vehicle</h2>
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
            <Select
              value={vehForm.vehicleType}
              onChange={(e) => setVehForm({ ...vehForm, vehicleType: e.target.value })}
            >
              {["Hatchback", "Sedan", "SUV", "Luxury", "Bike", "AutoRickshaw"].map((vt) => (
                <option key={vt} value={vt}>
                  {vt}
                </option>
              ))}
            </Select>
            <Input
              placeholder="Make (e.g. Toyota)"
              value={vehForm.make}
              onChange={(e) => setVehForm({ ...vehForm, make: e.target.value })}
            />
            <Input
              placeholder="Model (e.g. Camry)"
              value={vehForm.model}
              onChange={(e) => setVehForm({ ...vehForm, model: e.target.value })}
            />
            <Input
              placeholder="Plate Number"
              value={vehForm.plateNumber}
              onChange={(e) => setVehForm({ ...vehForm, plateNumber: e.target.value })}
            />
            <Button
              variant="secondary"
              disabled={!vehForm.make || !vehForm.plateNumber || addVehicle.isPending}
              onClick={() => addVehicle.mutate()}
            >
              <Plus className="h-4 w-4" /> Add Vehicle
            </Button>
          </div>
        </Card>

        <div className="grid gap-3 md:grid-cols-3">
          {vehicles.map((v) => (
            <Card key={v.id} className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">
                  {v.year} {v.make} {v.model}
                </span>
                <Badge tone="blue">{v.vehicleType}</Badge>
              </div>
              <p className="text-xs text-slate-500">
                Plate: <b>{v.plateNumber}</b> · {v.color} · {v.seats} seats
              </p>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 pb-20">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> Fleet Drivers
          </p>
          <p className="mt-1 text-2xl font-extrabold">{drivers.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Car className="h-3.5 w-3.5" /> Active Vehicles
          </p>
          <p className="mt-1 text-2xl font-extrabold">{vehicles.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <BarChart3 className="h-3.5 w-3.5" /> Fleet Rides
          </p>
          <p className="mt-1 text-2xl font-extrabold">{analytics?.totalRides ?? rides.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Gross Revenue</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {formatCurrency(analytics?.grossRevenue ?? 0, tenant?.currencyCode)}
          </p>
        </Card>
      </div>

      <Card className="p-4 space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Recent Fleet Bookings</h2>
        <div className="divide-y divide-slate-100">
          {rides.slice(0, 8).map((r) => (
            <div key={r.id} className="flex items-center justify-between py-2.5 text-xs">
              <div>
                <p className="font-bold text-slate-900">
                  {r.bookingReference} · {r.passengerName}
                </p>
                <p className="text-slate-500">
                  {r.pickupAddress} → {r.dropoffAddress}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatCurrency(r.finalFare ?? r.estimatedFare, r.currencyCode)}</p>
                <Badge tone="blue">{r.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
