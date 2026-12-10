"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Car,
  Clock,
  Wallet,
  Plus,
  Star,
  TrendingUp,
  CheckCircle2,
  Fuel,
  Building2,
} from "lucide-react";
import { AppModeShell, type AppShellNavItem } from "@/components/shell/AppModeShell";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import {
  INITIAL_VENDOR_BOOKINGS,
  INITIAL_VENDOR_DRIVERS,
  INITIAL_VENDOR_VEHICLES,
  type VendorBookingItem,
  type VendorDriverItem,
  type VendorVehicleItem,
} from "@/lib/ola-demo-data";

const NAV_ITEMS: AppShellNavItem[] = [
  { id: "home", label: "Overview", icon: LayoutDashboard },
  { id: "drivers", label: "Drivers", icon: Users },
  { id: "vehicles", label: "Vehicles", icon: Car },
  { id: "bookings", label: "Bookings", icon: Clock },
  { id: "payouts", label: "Payouts", icon: Wallet },
];

export function VendorAppView() {
  const [activeTab, setActiveTab] = useState("home");
  const [drivers, setDrivers] = useState<VendorDriverItem[]>(INITIAL_VENDOR_DRIVERS);
  const [vehicles, setVehicles] = useState<VendorVehicleItem[]>(INITIAL_VENDOR_VEHICLES);
  const [bookings, setBookings] = useState<VendorBookingItem[]>(INITIAL_VENDOR_BOOKINGS);
  const [openBids, setOpenBids] = useState([
    {
      id: "bid-1",
      ref: "NET-9041",
      route: "Bengaluru → Mysuru (Oneway)",
      category: "Prime Sedan",
      fare: 2450,
      commission: 612,
      pickupTime: "Today, 3:30 PM",
    },
    {
      id: "bid-2",
      ref: "NET-9048",
      route: "ITPL Corporate Shuttle (8h Rental)",
      category: "Prime SUV",
      fare: 3200,
      commission: 800,
      pickupTime: "Tomorrow, 8:30 AM",
    },
  ]);
  const [bookingFilter, setBookingFilter] = useState<string>("All");

  const [showAddDriver, setShowAddDriver] = useState(false);
  const [drvForm, setDrvForm] = useState({ name: "", phone: "", license: "" });

  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [vehForm, setVehForm] = useState({
    make: "",
    model: "",
    plate: "",
    category: "Prime Sedan" as VendorVehicleItem["category"],
    fuelType: "CNG" as VendorVehicleItem["fuelType"],
  });

  const totalRevenue = drivers.reduce((acc, d) => acc + d.todayEarnings, 0);
  const onlineDriversCount = drivers.filter((d) => d.status !== "Offline").length;
  const vendorCommissionToday = Math.round(totalRevenue * 0.25);

  const handleAddDriver = () => {
    if (!drvForm.name || !drvForm.phone) return;
    const newDrv: VendorDriverItem = {
      id: `vd-${Date.now()}`,
      name: drvForm.name,
      phone: drvForm.phone,
      license: drvForm.license || "KA01-2025-009911",
      status: "Online",
      vehicleId: null,
      vehicleLabel: "Unassigned",
      rating: 5.0,
      todayTrips: 0,
      todayEarnings: 0,
    };
    setDrivers((prev) => [newDrv, ...prev]);
    setDrvForm({ name: "", phone: "", license: "" });
    setShowAddDriver(false);
  };

  const handleAddVehicle = () => {
    if (!vehForm.make || !vehForm.plate) return;
    const newVeh: VendorVehicleItem = {
      id: `vv-${Date.now()}`,
      make: vehForm.make,
      model: vehForm.model || "Tour",
      year: 2025,
      plate: vehForm.plate.toUpperCase(),
      category: vehForm.category,
      fuelType: vehForm.fuelType,
      status: "Active",
      assignedDriverName: null,
      odometerKm: 120,
    };
    setVehicles((prev) => [newVeh, ...prev]);
    setVehForm({ make: "", model: "", plate: "", category: "Prime Sedan", fuelType: "CNG" });
    setShowAddVehicle(false);
  };

  const handleAcceptNetworkBid = (bid: (typeof openBids)[number]) => {
    setOpenBids((prev) => prev.filter((b) => b.id !== bid.id));
    setBookings((prev) => [
      {
        id: `vb-${Date.now()}`,
        ref: bid.ref,
        passengerName: "Corporate / Network Client",
        driverName: drivers[0]?.name || "Rajesh Kumar",
        vehicleLabel: drivers[0]?.vehicleLabel || "KA 03 MN 4821",
        route: bid.route,
        fare: bid.fare,
        vendorCommission: bid.commission,
        status: "Scheduled",
        timeLabel: bid.pickupTime,
      },
      ...prev,
    ]);
  };

  return (
    <AppModeShell
      appType="vendor"
      appTitle="Ola OS Fleet"
      appSubtitle="Vendor & Operator App"
      accentColor="#fbbf24"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerRight={
        <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
          {onlineDriversCount}/{drivers.length} Active
        </span>
      }
    >
      {(mode) => {
        // --- DRIVERS TAB ---
        if (activeTab === "drivers") {
          return (
            <div className="mx-auto max-w-5xl space-y-4 p-4 pb-20">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900">Fleet Drivers</h1>
                  <p className="text-xs text-slate-500">Manage partner drivers & duty status</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowAddDriver((v) => !v)}
                  className="bg-slate-950 text-amber-400"
                >
                  <Plus className="h-4 w-4" /> Add Driver
                </Button>
              </div>

              {showAddDriver && (
                <Card className="p-4 space-y-3 border-amber-300 bg-amber-50/40">
                  <h2 className="text-sm font-bold text-slate-900">Onboard New Fleet Driver</h2>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <Input
                      placeholder="Full Name"
                      value={drvForm.name}
                      onChange={(e) => setDrvForm({ ...drvForm, name: e.target.value })}
                    />
                    <Input
                      placeholder="Phone (+91 ...)"
                      value={drvForm.phone}
                      onChange={(e) => setDrvForm({ ...drvForm, phone: e.target.value })}
                    />
                    <Input
                      placeholder="DL Number"
                      value={drvForm.license}
                      onChange={(e) => setDrvForm({ ...drvForm, license: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleAddDriver}>
                      Save Driver
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setShowAddDriver(false)}>
                      Cancel
                    </Button>
                  </div>
                </Card>
              )}

              <div className={mode === "web" ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
                {drivers.map((d) => (
                  <Card key={d.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-extrabold text-slate-900">{d.name}</p>
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            {d.rating}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{d.phone} · {d.license}</p>
                      </div>
                      <Badge
                        tone={
                          d.status === "OnTrip"
                            ? "amber"
                            : d.status === "Online"
                            ? "green"
                            : "neutral"
                        }
                      >
                        {d.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <span className="font-medium text-slate-700">{d.vehicleLabel}</span>
                      <span className="font-extrabold text-emerald-600">
                        ₹{d.todayEarnings} ({d.todayTrips} trips)
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        }

        // --- VEHICLES TAB ---
        if (activeTab === "vehicles") {
          return (
            <div className="mx-auto max-w-5xl space-y-4 p-4 pb-20">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900">Fleet Vehicles</h1>
                  <p className="text-xs text-slate-500">{vehicles.length} registered cabs & EVs</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowAddVehicle((v) => !v)}
                  className="bg-slate-950 text-amber-400"
                >
                  <Plus className="h-4 w-4" /> Add Vehicle
                </Button>
              </div>

              {showAddVehicle && (
                <Card className="p-4 space-y-3 border-amber-300 bg-amber-50/40">
                  <h2 className="text-sm font-bold text-slate-900">Register New Cab</h2>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    <Input
                      placeholder="Make (e.g. Maruti)"
                      value={vehForm.make}
                      onChange={(e) => setVehForm({ ...vehForm, make: e.target.value })}
                    />
                    <Input
                      placeholder="Model (e.g. Dzire)"
                      value={vehForm.model}
                      onChange={(e) => setVehForm({ ...vehForm, model: e.target.value })}
                    />
                    <Input
                      placeholder="Plate (KA 01 ...)"
                      value={vehForm.plate}
                      onChange={(e) => setVehForm({ ...vehForm, plate: e.target.value })}
                    />
                    <Select
                      value={vehForm.category}
                      onChange={(e) =>
                        setVehForm({
                          ...vehForm,
                          category: e.target.value as VendorVehicleItem["category"],
                        })
                      }
                    >
                      {["Mini", "Prime Sedan", "Prime SUV", "Auto", "Bike", "EV"].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                    <Select
                      value={vehForm.fuelType}
                      onChange={(e) =>
                        setVehForm({
                          ...vehForm,
                          fuelType: e.target.value as VendorVehicleItem["fuelType"],
                        })
                      }
                    >
                      {["CNG", "Electric", "Petrol", "Diesel"].map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleAddVehicle}>
                      Register Cab
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setShowAddVehicle(false)}>
                      Cancel
                    </Button>
                  </div>
                </Card>
              )}

              <div className={mode === "web" ? "grid gap-3 md:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
                {vehicles.map((v) => (
                  <Card key={v.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {v.year} {v.make} {v.model}
                        </p>
                        <p className="text-xs font-bold text-slate-600">{v.plate}</p>
                      </div>
                      <Badge tone={v.status === "OnTrip" ? "amber" : "green"}>{v.status}</Badge>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Fuel className="h-3.5 w-3.5" /> {v.fuelType} · {v.category}
                      </span>
                      <span>{v.odometerKm.toLocaleString()} km</span>
                    </div>

                    <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                      Captain: {v.assignedDriverName || "Unassigned"}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        }

        // --- BOOKINGS TAB ---
        if (activeTab === "bookings") {
          const filtered =
            bookingFilter === "All"
              ? bookings
              : bookings.filter((b) => b.status === bookingFilter);
          return (
            <div className="mx-auto max-w-5xl space-y-4 p-4 pb-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-lg font-extrabold text-slate-900">Fleet Bookings</h1>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {["All", "OnTrip", "Completed", "Scheduled"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setBookingFilter(f)}
                      className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                        bookingFilter === f
                          ? "bg-slate-950 text-amber-400"
                          : "bg-slate-200/70 text-slate-700"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className={mode === "web" ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
                {filtered.map((b) => (
                  <Card key={b.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900">
                        {b.ref} · {b.passengerName}
                      </span>
                      <Badge
                        tone={
                          b.status === "Completed"
                            ? "green"
                            : b.status === "OnTrip"
                            ? "amber"
                            : "blue"
                        }
                      >
                        {b.status}
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold text-slate-700">{b.route}</p>
                    <p className="text-[11px] text-slate-500">
                      Driver: {b.driverName} ({b.vehicleLabel}) · {b.timeLabel}
                    </p>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                      <span className="text-slate-500">Gross Fare: <b>₹{b.fare}</b></span>
                      <span className="font-extrabold text-emerald-600">
                        Your Share: +₹{b.vendorCommission}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        }

        // --- PAYOUTS TAB ---
        if (activeTab === "payouts") {
          return (
            <div className="mx-auto max-w-3xl space-y-4 p-4 pb-20">
              <Card className="border-0 bg-slate-950 p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Weekly Vendor Settlement
                    </p>
                    <p className="mt-1 text-3xl font-black text-amber-400">₹18,450</p>
                    <p className="mt-1 text-xs text-slate-300">
                      25% Operator Commission · Next auto-payout: Monday 10:00 AM
                    </p>
                  </div>
                  <Building2 className="h-8 w-8 text-amber-400" />
                </div>
              </Card>

              <Card className="p-4 space-y-3">
                <h2 className="text-sm font-extrabold text-slate-900">Settlement History</h2>
                {[
                  { id: "SET-904", period: "25 Nov – 1 Dec", amt: 16820, status: "Paid to ICICI •••• 9910" },
                  { id: "SET-891", period: "18 Nov – 24 Nov", amt: 15490, status: "Paid to ICICI •••• 9910" },
                ].map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{s.id} · {s.period}</p>
                      <p className="text-slate-500">{s.status}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600">₹{s.amt.toLocaleString()}</p>
                      <Badge tone="green">
                        <CheckCircle2 className="h-3 w-3" /> Settled
                      </Badge>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          );
        }

        // --- OVERVIEW / DASHBOARD TAB ---
        return (
          <div className="mx-auto max-w-6xl space-y-4 p-4 pb-20">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Card className="p-4 bg-slate-950 text-white border-0">
                <p className="text-[11px] font-semibold text-slate-400">Today&apos;s Fleet Gross</p>
                <p className="mt-1 text-2xl font-black text-amber-400">
                  ₹{totalRevenue.toLocaleString()}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-[11px] font-semibold text-slate-500">Vendor Share (25%)</p>
                <p className="mt-1 text-2xl font-black text-emerald-600">
                  ₹{vendorCommissionToday.toLocaleString()}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-[11px] font-semibold text-slate-500">Online Drivers</p>
                <p className="mt-1 text-2xl font-black text-slate-900">
                  {onlineDriversCount} / {drivers.length}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-[11px] font-semibold text-slate-500">Fleet Vehicles</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{vehicles.length}</p>
              </Card>
            </div>

            <div className={mode === "web" ? "grid gap-4 lg:grid-cols-12" : "space-y-4"}>
              <Card className={`p-4 space-y-3 ${mode === "web" ? "lg:col-span-7" : ""}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">Live Fleet Activity</h2>
                  <button
                    onClick={() => setActiveTab("bookings")}
                    className="text-xs font-bold text-amber-600 hover:underline cursor-pointer"
                  >
                    View All
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <div key={b.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">
                          {b.ref} · {b.route}
                        </p>
                        <p className="text-slate-500">
                          {b.driverName} · {b.vehicleLabel}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-slate-900">₹{b.fare}</p>
                        <Badge tone={b.status === "OnTrip" ? "amber" : b.status === "Completed" ? "green" : "blue"}>
                          {b.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className={`p-4 space-y-3 ${mode === "web" ? "lg:col-span-5" : ""}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">Top Performing Captains</h2>
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="space-y-2.5">
                  {drivers.slice(0, 3).map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{d.name}</p>
                        <p className="text-[11px] text-slate-500">{d.vehicleLabel}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-emerald-600">₹{d.todayEarnings}</p>
                        <p className="text-[10px] text-slate-500">{d.todayTrips} trips</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Open Network Bidding Trips (Outsourced Dispatch) */}
            <Card className="p-4 space-y-3 border-amber-200 bg-amber-50/40">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Open Network Trips (Vendor Bidding)
                  </h2>
                  <p className="text-[11px] text-slate-600">
                    Claim outsourced intercity &amp; corporate duties from the central dispatch pool
                  </p>
                </div>
                <Badge tone="amber">{openBids.length} Open</Badge>
              </div>
              {openBids.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  All network trips claimed! Check Bookings tab for scheduled duties.
                </p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {openBids.map((bid) => (
                    <div
                      key={bid.id}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-slate-900">
                          {bid.ref} · {bid.route}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {bid.category} · {bid.pickupTime}
                        </p>
                        <p className="mt-1 font-bold text-emerald-700">
                          Fare ₹{bid.fare} · Your Share +₹{bid.commission}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAcceptNetworkBid(bid)}
                        className="shrink-0 bg-slate-950 text-amber-400 font-extrabold text-xs"
                      >
                        Claim Trip
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        );
      }}
    </AppModeShell>
  );
}
