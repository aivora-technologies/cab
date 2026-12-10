"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Film,
  Pause,
  Play,
  Sparkles,
  ArrowRight,
  Maximize2,
  X,
} from "lucide-react";
import { useThemeStore } from "@/lib/theme-store";
import { Button } from "@/components/ui/primitives";

const PHOTOS = [
  {
    id: "city",
    src: "/media/cab-city.jpg",
    title: "Daily Electric & Sedan Fleet",
    tag: "51 KB · HD",
    caption: "Clean, air-conditioned city cabs ready in 2–3 minutes.",
  },
  {
    id: "airport",
    src: "/media/cab-airport.jpg",
    title: "Airport Executive SUVs",
    tag: "45 KB · HD",
    caption: "Zero-surge terminal transfers with flight-sync pickup.",
  },
  {
    id: "captain",
    src: "/media/cab-captain.jpg",
    title: "Verified Ola OS Captains",
    tag: "49 KB · HD",
    caption: "Background-verified drivers with 4-digit OTP ride start.",
  },
];

const VIDEO_REELS = [
  {
    id: "reel-1",
    title: "Ola OS City Ride · 2-Min Pickup",
    duration: "0:08",
    slides: ["/media/cab-city.jpg", "/media/cab-captain.jpg"],
    overlayTag: "LIVE RIDE REEL",
    overlaySub: "OTP 4821 · Indiranagar → MG Road",
  },
  {
    id: "reel-2",
    title: "Airport Express & Fleet Dispatch",
    duration: "0:06",
    slides: ["/media/cab-airport.jpg", "/media/cab-city.jpg"],
    overlayTag: "AIRPORT REEL",
    overlaySub: "Zero Surge · BLR Terminal 2",
  },
];

export function PremiumMediaGallery() {
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [slideTick, setSlideTick] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<(typeof PHOTOS)[number] | null>(null);

  const activeReel = VIDEO_REELS[activeReelIdx];

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setSlideTick((t) => t + 1);
    }, 3200);
    return () => clearInterval(id);
  }, [playing]);

  const currentSlideSrc = activeReel.slides[slideTick % activeReel.slides.length];

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="space-y-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold"
            style={{ backgroundColor: softBg, color: "#111827" }}
          >
            <Sparkles className="h-3.5 w-3.5" /> FLEET PHOTOS &amp; MINI VIDEO REELS
          </span>
          <h2 className="text-3xl font-black tracking-tight text-slate-950">
            See Ola OS in Motion
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Lightweight, fast-loading fleet photos (~48 KB each) and interactive motion reels.
          </p>
        </div>

        <Link href="/customer">
          <Button
            size="sm"
            className="font-extrabold text-xs"
            style={{ backgroundColor: accent, color: textOnAccent }}
          >
            Book Your Cab <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Compact Interactive Video Reel Player */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
              <Film className="h-4 w-4" style={{ color: accent === "#FACC15" ? "#CA8A04" : accent }} />
              Compact Video Reels
            </span>
            <div className="flex gap-1.5">
              {VIDEO_REELS.map((r, idx) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setActiveReelIdx(idx);
                    setSlideTick(0);
                  }}
                  className="rounded-full px-2.5 py-1 text-[10px] font-extrabold transition cursor-pointer"
                  style={
                    idx === activeReelIdx
                      ? { backgroundColor: accent, color: textOnAccent }
                      : { backgroundColor: "#F1F5F9", color: "#475569" }
                  }
                >
                  Reel {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* 16:9 Motion Video Viewport */}
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-950">
            <AnimatePresence mode="wait">
              <motion.img
                key={`${activeReel.id}-${currentSlideSrc}`}
                src={currentSlideSrc}
                alt={activeReel.title}
                initial={{ opacity: 0.4, scale: 1.0 }}
                animate={
                  playing
                    ? { opacity: 1, scale: 1.08 }
                    : { opacity: 1, scale: 1.02 }
                }
                exit={{ opacity: 0.3 }}
                transition={{ duration: 3.0, ease: "easeOut" }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>

            {/* Gradient Overlay + Live HUD */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/30 p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black"
                  style={{ backgroundColor: accent, color: textOnAccent }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {activeReel.overlayTag}
                </span>
                <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white">
                  {activeReel.duration}
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-white">{activeReel.title}</p>
                  <p className="text-[11px] text-slate-200">{activeReel.overlaySub}</p>
                </div>
                <button
                  onClick={() => setPlaying((p) => !p)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-lg cursor-pointer transition hover:scale-105"
                  style={{ backgroundColor: accent, color: textOnAccent }}
                  aria-label={playing ? "Pause reel" : "Play reel"}
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Animated Progress Bar */}
            {playing && (
              <motion.div
                key={`prog-${slideTick}-${activeReelIdx}`}
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 3.2, ease: "linear" }}
                className="absolute bottom-0 left-0 h-1"
                style={{ backgroundColor: accent }}
              />
            )}
          </div>
        </div>

        {/* Right: 3 Compact Fleet Photos Grid */}
        <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
          {PHOTOS.map((photo, idx) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              whileHover={{ y: -5 }}
              onClick={() => setLightboxPhoto(photo)}
              className="group cursor-pointer overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-xl transition flex flex-col"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span
                  className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-xs"
                  style={{ backgroundColor: accent, color: textOnAccent }}
                >
                  <Camera className="h-3 w-3" /> {photo.tag}
                </span>
                <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 group-hover:opacity-100 transition">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="p-3.5 space-y-1 flex-1">
                <h3 className="text-xs font-extrabold text-slate-950">{photo.title}</h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">{photo.caption}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="relative aspect-video bg-slate-100">
                <img
                  src={lightboxPhoto.src}
                  alt={lightboxPhoto.title}
                  className="h-full w-full object-cover"
                />
                <button
                  onClick={() => setLightboxPhoto(null)}
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-slate-950">{lightboxPhoto.title}</h3>
                  <p className="text-xs text-slate-600">{lightboxPhoto.caption}</p>
                </div>
                <Link href="/customer">
                  <Button
                    size="sm"
                    style={{ backgroundColor: accent, color: textOnAccent }}
                    className="font-extrabold text-xs shrink-0"
                  >
                    Book Now
                  </Button>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
