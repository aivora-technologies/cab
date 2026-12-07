"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palette, RotateCcw, Check } from "lucide-react";
import { THEME_PRESETS, useThemeStore } from "@/lib/theme-store";

export function ThemeCustomizerButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const accent = useThemeStore((s) => s.accent);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);
  const presetName = useThemeStore((s) => s.presetName);
  const setPreset = useThemeStore((s) => s.setPreset);
  const setCustomColor = useThemeStore((s) => s.setCustomColor);
  const resetDefault = useThemeStore((s) => s.resetDefault);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        title="Customize Theme Color"
        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-800 shadow-xs hover:bg-slate-50 transition cursor-pointer"
      >
        <span
          className="h-3.5 w-3.5 rounded-full border border-black/15 shadow-inner"
          style={{ backgroundColor: accent }}
        />
        <Palette className="h-3.5 w-3.5 text-slate-600" />
        {!compact && <span className="hidden md:inline">Theme</span>}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 top-11 z-50 w-68 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold text-slate-900">Customize Theme Color</p>
                  <p className="text-[10px] font-medium text-slate-500">
                    Active: <b>{presetName}</b> ({accent})
                  </p>
                </div>
                <button
                  onClick={resetDefault}
                  title="Reset to White & Yellow"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {THEME_PRESETS.map((p) => {
                  const selected = accent.toLowerCase() === p.accent.toLowerCase();
                  return (
                    <button
                      key={p.name}
                      onClick={() => setPreset(p)}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-[10px] font-bold transition cursor-pointer ${
                        selected
                          ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-black/10"
                        style={{ backgroundColor: p.accent, color: p.textOnAccent }}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className="truncate max-w-full text-slate-800">{p.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-xs font-bold text-slate-800">Pick Any Custom Color</span>
                <label className="relative flex items-center gap-2 cursor-pointer">
                  <span
                    className="rounded-lg px-2 py-1 text-[10px] font-extrabold shadow-xs"
                    style={{ backgroundColor: accent, color: textOnAccent }}
                  >
                    Choose
                  </span>
                  <input
                    type="color"
                    value={accent}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className="sr-only"
                  />
                </label>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
