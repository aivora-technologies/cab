"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface GpsPosition {
  lat: number;
  lng: number;
  accuracy?: number;
}

export function useLiveGps() {
  const [status, setStatus] = useState<"idle" | "locating" | "connected" | "error">("idle");
  const [position, setPosition] = useState<GpsPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const connectGps = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("error");
      setError("Browser GPS is not supported on this device.");
      return;
    }

    setStatus("locating");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        });
        setStatus("connected");

        stopWatching();
        watchIdRef.current = navigator.geolocation.watchPosition(
          (update) => {
            setPosition({
              lat: update.coords.latitude,
              lng: update.coords.longitude,
              accuracy: Math.round(update.coords.accuracy),
            });
            setStatus("connected");
          },
          () => {
            // keep last known position if watch briefly drops
          },
          { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
        );
      },
      (err) => {
        setStatus("error");
        setError(err.message || "Location permission denied.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [stopWatching]);

  useEffect(() => {
    return () => stopWatching();
  }, [stopWatching]);

  return { status, position, error, connectGps };
}
