"use client";

import { useEffect, useRef } from "react";
import type LType from "leaflet";

export interface MapDriverMarker {
  id: string;
  name: string;
  lat: number;
  lng: number;
  vehicleType?: string | null;
  status?: string;
}

interface LiveRideMapProps {
  center?: [number, number];
  pickup?: { lat: number; lng: number; label?: string } | null;
  dropoff?: { lat: number; lng: number; label?: string } | null;
  routePolyline?: [number, number][];
  drivers?: MapDriverMarker[];
  heightClass?: string;
  onMapClick?: (lat: number, lng: number) => void;
}

export function LiveRideMap({
  center = [37.7749, -122.4194],
  pickup,
  dropoff,
  routePolyline,
  drivers = [],
  heightClass = "h-full w-full",
  onMapClick,
}: LiveRideMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const layerGroupRef = useRef<LType.LayerGroup | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);

  useEffect(() => {
    let mounted = true;
    let ro: ResizeObserver | null = null;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!mounted || !containerRef.current) return;

      leafletRef.current = L;
      const map = L.map(containerRef.current, {
        center,
        zoom: 13,
        zoomControl: false,
      });

      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        maxZoom: 19,
      }).addTo(map);

      const group = L.layerGroup().addTo(map);
      mapRef.current = map;
      layerGroupRef.current = group;

      if (onMapClick) {
        map.on("click", (e: LType.LeafletMouseEvent) => {
          onMapClick(e.latlng.lat, e.latlng.lng);
        });
      }

      // Ensure map adjusts smoothly when toggling Mobile / Web View
      ro = new ResizeObserver(() => {
        if (!mounted || mapRef.current !== map) return;
        try {
          if (map.getContainer()?.isConnected) {
            map.invalidateSize();
          }
        } catch {
          // ignore resize callbacks on unmounted map
        }
      });
      ro.observe(containerRef.current);
    }

    initMap();

    return () => {
      mounted = false;
      ro?.disconnect();
      ro = null;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Re-render markers & route polyline when props change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    const L = leafletRef.current;
    if (!map || !group || !L) return;

    group.clearLayers();
    const boundsPoints: [number, number][] = [];

    if (routePolyline && routePolyline.length > 1) {
      const secondary =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--brand-secondary")
          .trim() || "#2563EB";
      L.polyline(routePolyline, {
        color: secondary,
        weight: 5,
        opacity: 0.88,
        lineJoin: "round",
      }).addTo(group);
      routePolyline.forEach((pt) => boundsPoints.push(pt));
    }

    if (pickup) {
      const icon = L.divIcon({
        className: "",
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:#10B981;border:4px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35)"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      L.marker([pickup.lat, pickup.lng], { icon })
        .bindPopup(`<b>Pickup</b><br/>${pickup.label || "Pickup point"}`)
        .addTo(group);
      boundsPoints.push([pickup.lat, pickup.lng]);
    }

    if (dropoff) {
      const icon = L.divIcon({
        className: "",
        html: `<div style="width:20px;height:20px;border-radius:4px;background:#0F172A;border:4px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35)"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      L.marker([dropoff.lat, dropoff.lng], { icon })
        .bindPopup(`<b>Drop-off</b><br/>${dropoff.label || "Destination"}`)
        .addTo(group);
      boundsPoints.push([dropoff.lat, dropoff.lng]);
    }

    drivers.forEach((d) => {
      const isBike = d.vehicleType === "Bike" || d.vehicleType === "AutoRickshaw";
      const bg = d.status === "OnTrip" ? "#F59E0B" : "#0F172A";
      const glyph = isBike ? "🏍️" : "🚕";
      const icon = L.divIcon({
        className: "",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:${bg};color:#fff;font-size:15px;border:2.5px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.3)">${glyph}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      L.marker([d.lat, d.lng], { icon })
        .bindPopup(`<b>${d.name}</b><br/>${d.vehicleType || "Cab"} · ${d.status || "Online"}`)
        .addTo(group);
      boundsPoints.push([d.lat, d.lng]);
    });

    if (boundsPoints.length >= 2) {
      map.fitBounds(boundsPoints, { padding: [50, 50], maxZoom: 15 });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 14);
    } else {
      map.setView(center, 13);
    }
  }, [center, pickup, dropoff, routePolyline, drivers]);

  return (
    <div className={`relative overflow-hidden bg-slate-100 ${heightClass}`}>
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
