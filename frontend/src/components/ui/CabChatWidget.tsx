"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useThemeStore } from "@/lib/theme-store";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  action?: { label: string; href: string };
  time: string;
}

const QUICK_PROMPTS = [
  "Book a cab now",
  "Airport fare estimate",
  "Driver / Vendor signup",
  "Pricing & 7-day trial",
];

function getBotReply(input: string): {
  text: string;
  action?: { label: string; href: string };
} {
  const q = input.toLowerCase();
  if (q.includes("book") || q.includes("cab") || q.includes("ride") || q.includes("customer")) {
    return {
      text: "You can book Auto, Mini, Prime Sedan, SUV, Bike Express, or Airport rides in 30 seconds with live GPS and 4-digit OTP protection.",
      action: { label: "Open Customer App", href: "/customer" },
    };
  }
  if (q.includes("airport") || q.includes("fare") || q.includes("price") && q.includes("km")) {
    return {
      text: "Airport Express transfers have Zero Surge pricing starting at ₹649 (+ ₹12/km). Use promo code AIRPORT150 for flat ₹150 off!",
      action: { label: "Estimate on Map", href: "/customer" },
    };
  }
  if (q.includes("driver") || q.includes("captain") || q.includes("kyc")) {
    return {
      text: "Captains earn daily streak bonuses + instant 24x7 IMPS payouts. Keep your LMV-TR Driving License, RC, and Insurance ready.",
      action: { label: "Open Driver App", href: "/driver" },
    };
  }
  if (q.includes("vendor") || q.includes("fleet") || q.includes("bid")) {
    return {
      text: "Fleet Vendors get a 25% operator commission split, driver/cab onboarding, and Open Network Trip Bidding.",
      action: { label: "Open Vendor Portal", href: "/vendor" },
    };
  }
  if (q.includes("pricing") || q.includes("trial") || q.includes("plan") || q.includes("cost")) {
    return {
      text: "Ola OS includes a 7-day free trial (no credit card required). Plans start at ₹4,999/mo (CRM Core) and ₹14,999/mo (CRM + Branded Website).",
      action: { label: "View Pricing Plans", href: "/pricing" },
    };
  }
  if (q.includes("api") || q.includes("sandbox")) {
    return {
      text: "Test our Fare Quote, Ride Booking, and Vendor Settlement APIs live in the interactive API Sandbox.",
      action: { label: "Open API Sandbox", href: "/api-sandbox" },
    };
  }
  if (q.includes("safety") || q.includes("sos") || q.includes("otp")) {
    return {
      text: "Every ride is protected by a 4-digit Start OTP, live GPS sharing, and our 24x7 SOS helpline (1800-102-RIDE).",
      action: { label: "Safety Details", href: "/safety" },
    };
  }
  return {
    text: "I can help with cab bookings, airport fares, driver/vendor onboarding, pricing plans, or API sandbox testing. Choose a quick topic below or open an app!",
    action: { label: "Book a Live Demo", href: "/demo" },
  };
}

export function CabChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m-1",
      sender: "bot",
      text: "Hi! Welcome to Ola OS Support. How can I help with your ride, driver account, or cab fleet today?",
      time: "Now",
    },
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);
  const accent = useThemeStore((s) => s.accent);
  const softBg = useThemeStore((s) => s.softBg);
  const textOnAccent = useThemeStore((s) => s.textOnAccent);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text) return;

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      time: now,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawText) setInput("");

    setTimeout(() => {
      const reply = getBotReply(text);
      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: "bot",
        text: reply.text,
        action: reply.action,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 320);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-[calc(100vw-2.5rem)] max-w-[365px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.22)] flex flex-col"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3.5 border-b border-black/5"
              style={{ backgroundColor: accent, color: textOnAccent }}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/85 text-slate-950 shadow-2xs">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-black leading-tight">Ola OS Assistant</p>
                  <p className="flex items-center gap-1 text-[10px] font-bold opacity-85">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    24x7 Ride &amp; Fleet Support
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-slate-900 hover:bg-white transition cursor-pointer"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="h-72 overflow-y-auto bg-slate-50/70 p-3.5 space-y-3"
            >
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${
                    m.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                      m.sender === "user"
                        ? "font-semibold"
                        : "bg-white border border-slate-200 text-slate-800"
                    }`}
                    style={
                      m.sender === "user"
                        ? { backgroundColor: accent, color: textOnAccent }
                        : undefined
                    }
                  >
                    <p>{m.text}</p>
                    {m.action && (
                      <Link
                        href={m.action.href}
                        onClick={() => setOpen(false)}
                        className="mt-2 inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition"
                        style={{ backgroundColor: softBg, color: "#111827" }}
                      >
                        {m.action.label} <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400">{m.time}</span>
                </motion.div>
              ))}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-t border-slate-100 bg-white px-3 py-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  <Sparkles className="inline h-2.5 w-2.5 mr-1 text-amber-500" />
                  {q}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about rides, fares, drivers, or fleet..."
                className="h-9 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs transition hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: accent, color: textOnAccent }}
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full shadow-[0_12px_32px_rgba(15,23,42,0.22)] border-2 border-white cursor-pointer"
        style={{ backgroundColor: accent, color: textOnAccent }}
        aria-label="Open Ola OS Chat"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && (
          <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 animate-pulse" />
        )}
      </motion.button>
    </div>
  );
}
