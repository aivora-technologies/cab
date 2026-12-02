"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferred || dismissed) return null;

  const handleInstall = async () => {
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  };

  return (
    <div className="fixed top-3 left-3 right-3 z-50 mx-auto max-w-md rounded-2xl bg-[var(--brand-primary)] p-3 text-white shadow-xl flex items-center justify-between gap-3 border border-white/15">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="h-9 w-9 shrink-0 rounded-xl bg-[var(--brand-secondary)] flex items-center justify-center">
          <Download className="h-4 w-4" />
        </div>
        <div className="truncate">
          <p className="text-xs font-semibold">Install Mobile App</p>
          <p className="text-[11px] text-slate-300 truncate">
            Add to home screen for full-screen native experience
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={handleInstall}
          className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-900 cursor-pointer"
        >
          Install
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Dismiss install prompt"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
