"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ThemePreset {
  name: string;
  accent: string;
  accentHover: string;
  softBg: string;
  textOnAccent: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    name: "Taxi Yellow",
    accent: "#FACC15",
    accentHover: "#EAB308",
    softBg: "#FEF9C3",
    textOnAccent: "#111827",
  },
  {
    name: "Royal Amber",
    accent: "#F59E0B",
    accentHover: "#D97706",
    softBg: "#FEF3C7",
    textOnAccent: "#111827",
  },
  {
    name: "Emerald Cab",
    accent: "#10B981",
    accentHover: "#059669",
    softBg: "#D1FAE5",
    textOnAccent: "#FFFFFF",
  },
  {
    name: "Electric Blue",
    accent: "#2563EB",
    accentHover: "#1D4ED8",
    softBg: "#DBEAFE",
    textOnAccent: "#FFFFFF",
  },
  {
    name: "Crimson Red",
    accent: "#E11D48",
    accentHover: "#BE123C",
    softBg: "#FFE4E6",
    textOnAccent: "#FFFFFF",
  },
  {
    name: "Midnight Slate",
    accent: "#0F172A",
    accentHover: "#1E293B",
    softBg: "#F1F5F9",
    textOnAccent: "#FFFFFF",
  },
];

function getContrastText(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#111827";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#111827" : "#FFFFFF";
}

function hexToSoftBg(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#FEF9C3";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, 0.14)`;
}

interface ThemeState {
  accent: string;
  accentHover: string;
  softBg: string;
  textOnAccent: string;
  presetName: string;
  setPreset: (preset: ThemePreset) => void;
  setCustomColor: (hex: string) => void;
  resetDefault: () => void;
}

const DEFAULT_THEME = THEME_PRESETS[0]; // White & Yellow

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      accent: DEFAULT_THEME.accent,
      accentHover: DEFAULT_THEME.accentHover,
      softBg: DEFAULT_THEME.softBg,
      textOnAccent: DEFAULT_THEME.textOnAccent,
      presetName: DEFAULT_THEME.name,

      setPreset: (preset) =>
        set({
          accent: preset.accent,
          accentHover: preset.accentHover,
          softBg: preset.softBg,
          textOnAccent: preset.textOnAccent,
          presetName: preset.name,
        }),

      setCustomColor: (hex) =>
        set({
          accent: hex,
          accentHover: hex,
          softBg: hexToSoftBg(hex),
          textOnAccent: getContrastText(hex),
          presetName: "Custom",
        }),

      resetDefault: () =>
        set({
          accent: DEFAULT_THEME.accent,
          accentHover: DEFAULT_THEME.accentHover,
          softBg: DEFAULT_THEME.softBg,
          textOnAccent: DEFAULT_THEME.textOnAccent,
          presetName: DEFAULT_THEME.name,
        }),
    }),
    { name: "olamove-theme-v1" }
  )
);
