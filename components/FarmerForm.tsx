"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { CompareRequest, CropName } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { CROP_LABELS, UI_TEXT, type Lang } from "@/lib/i18n";
import MagicCalendar, { type CalendarMoment } from "@/components/ui/magic-calendar";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock,
  Loader2,
  MapPin,
  Search,
  X,
} from "lucide-react";

interface FarmerFormProps {
  value: CompareRequest;
  onChange: (next: CompareRequest) => void;
  onSubmit: (override?: CompareRequest) => void;
  loading?: boolean;
  lang?: Lang;
}

const QUANTITY_PRESETS = [250, 500, 1000, 2000];
const CITY_QUICK_PICKS = ["Bhopal", "Nashik", "Lucknow", "Kolar"] as const;

const HARVEST_MOMENTS: CalendarMoment[] = [
  { month: 11, day: 28, title: "Peak Tomato Dispatch", effect: "confetti", color: "#22c55e" },
  { month: 12, day: 15, title: "Rabi Onion Peak Arrival", effect: "glitter", color: "#f59e0b" },
  { month: 3, day: 10, title: "Early Summer Heatwave Alert", effect: "bonfire", color: "#ef4444" },
  { month: 6, day: 15, title: "Kharif Monsoon Onset", effect: "splash", color: "#0ea5e9" },
];

function formatDispatchLabel(iso: string) {
  const [datePart, timePart = "06:00"] = iso.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d) return iso.slice(0, 16);
  const dt = new Date(y, m - 1, d);
  const mon = dt.toLocaleString("en-US", { month: "short" });
  return `${d} ${mon} · ${timePart.slice(0, 5)}`;
}

export function FarmerForm({
  value,
  onChange,
  onSubmit,
  loading,
  lang = "en",
}: FarmerFormProps) {
  const t = UI_TEXT[lang];
  const isDynamicSearch = Boolean(value.locationQuery?.trim());
  const [calOpen, setCalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!calOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [calOpen]);

  const timePart = value.dispatchTime.split("T")[1]?.slice(0, 5) || "06:00";

  const handleQuickCity = (city: (typeof CITY_QUICK_PICKS)[number]) => {
    if (city === "Bhopal") {
      const next: CompareRequest = {
        ...value,
        state: "Madhya Pradesh",
        location: {
          lat: DEFAULT_DEMO_ORIGINS[0].lat,
          lng: DEFAULT_DEMO_ORIGINS[0].lng,
        },
        locationQuery: "",
      };
      onChange(next);
      onSubmit(next);
      return;
    }

    const next: CompareRequest = {
      ...value,
      locationQuery: city,
    };
    onChange(next);
    onSubmit(next);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="glass-surface space-y-3.5 rounded-2xl border p-4 sm:p-5"
    >
      {/* Unified Pan-India City / Pincode Search + Quick-Pick Pills */}
      <div className="glass-inset flex flex-col gap-2.5 rounded-xl p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={value.locationQuery ?? ""}
            onChange={(e) => onChange({ ...value, locationQuery: e.target.value })}
            placeholder={t.searchPlaceholder}
            aria-label="Search any Indian city or pincode"
            className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--background)]/75 pl-9 pr-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            <MapPin className="h-3 w-3 text-[var(--primary)]" />
          </span>
          {CITY_QUICK_PICKS.map((city) => {
            const isActive =
              city === "Bhopal"
                ? !isDynamicSearch
                : value.locationQuery?.trim().toLowerCase() === city.toLowerCase();

            return (
              <button
                key={city}
                type="button"
                disabled={loading}
                onClick={() => handleQuickCity(city)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                  isActive
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                    : "bg-[var(--background)]/65 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>
      </div>

      {isDynamicSearch && (
        <p className="px-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
          {t.nonMpPoolingNote}
        </p>
      )}

      {/* Crop, Weight, Dispatch Calendar & Compare */}
      <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <label className="flex flex-col gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] lg:col-span-2">
          <span>{t.crop}</span>
          <div className="relative">
            <select
              value={value.crop}
              onChange={(e) => onChange({ ...value, crop: e.target.value as CropName })}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-[var(--border)] bg-[var(--background)]/65 pl-3.5 pr-9 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              <optgroup label={lang === "hi" ? "सब्ज़ियाँ (जल्दी खराब होने वाली)" : "Vegetables (Perishable)"}>
                <option value="Tomato">{CROP_LABELS.Tomato[lang]}</option>
                <option value="Onion">{CROP_LABELS.Onion[lang]}</option>
                <option value="Potato">{CROP_LABELS.Potato[lang]}</option>
                <option value="Green Chilli">{CROP_LABELS["Green Chilli"][lang]}</option>
                <option value="Cauliflower">{CROP_LABELS.Cauliflower[lang]}</option>
              </optgroup>
              <optgroup label={lang === "hi" ? "अनाज, दलहन और तिलहन" : "Grains, Pulses & Oilseeds"}>
                <option value="Wheat">{CROP_LABELS.Wheat[lang]}</option>
                <option value="Soybean">{CROP_LABELS.Soybean[lang]}</option>
                <option value="Chana">{CROP_LABELS.Chana[lang]}</option>
                <option value="Mustard">{CROP_LABELS.Mustard[lang]}</option>
                <option value="Maize">{CROP_LABELS.Maize[lang]}</option>
              </optgroup>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          </div>
        </label>

        <div className="flex flex-col gap-1.5 lg:col-span-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            <span>{t.quantity}</span>
            <div className="flex gap-1">
              {QUANTITY_PRESETS.map((kg) => (
                <button
                  key={kg}
                  type="button"
                  onClick={() => onChange({ ...value, quantityKg: kg })}
                  className={`cursor-pointer rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold transition ${
                    value.quantityKg === kg
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                      : "bg-[var(--background)]/50 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {kg}
                </button>
              ))}
            </div>
          </div>
          <input
            type="number"
            min={50}
            max={50000}
            step={50}
            aria-label="Quantity in kg"
            value={value.quantityKg}
            onChange={(e) =>
              onChange({ ...value, quantityKg: Math.max(50, Number(e.target.value) || 500) })
            }
            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--background)]/65 px-3 font-mono-tabular text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        {/* Dispatch Date & Time Trigger -> Opens MagicCalendar */}
        <div className="flex flex-col gap-1.5 lg:col-span-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            {t.dispatchTime}
          </span>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setCalOpen(true)}
            aria-label="Choose dispatch date and time"
            className="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)]/65 px-3 font-mono-tabular text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--primary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            <span className="truncate">{formatDispatchLabel(value.dispatchTime)}</span>
            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--primary)]" />
          </button>
        </div>

        <div className="lg:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="group relative inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-xl border border-emerald-400/35 bg-gradient-to-b from-[#1a8a46] to-[#136834] px-4 text-sm font-bold text-white shadow-[0_3px_0_#0b4622,0_8px_18px_-6px_rgba(21,128,61,0.45)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-[2px] active:shadow-[0_1px_0_#0b4622] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 dark:from-[#22c55e] dark:to-[#16a34a] dark:text-[#041208] dark:shadow-[0_3px_0_#14532d,0_8px_18px_-6px_rgba(34,197,94,0.35)]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                <span>{t.calculatingBtn}</span>
              </>
            ) : (
              <>
                <span>{isDynamicSearch ? t.searchCompareBtn : t.compareBtn}</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* MagicCalendar Popover Modal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {calOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setCalOpen(false)}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-label="Choose dispatch date and time"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex w-full max-w-[400px] flex-col gap-3"
                >
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                  {t.calTitle}
                </span>
                <button
                  type="button"
                  onClick={() => setCalOpen(false)}
                  aria-label="Close calendar"
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <MagicCalendar
                moments={HARVEST_MOMENTS}
                onSelectDate={(dateIso) => {
                  const dateOnly = dateIso.split("T")[0];
                  onChange({ ...value, dispatchTime: `${dateOnly}T${timePart}` });
                }}
              />

              <div className="glass-surface flex items-center justify-between gap-3 rounded-2xl border !bg-white/92 px-4 py-3 dark:!bg-[#0d160f]/92">
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)]">
                  <Clock className="h-4 w-4 text-[var(--primary)]" />
                  <span>{t.dispatchTime}</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={timePart}
                    onChange={(e) => {
                      const dateOnly = value.dispatchTime.split("T")[0] || "2026-11-28";
                      onChange({
                        ...value,
                        dispatchTime: `${dateOnly}T${e.target.value || "06:00"}`,
                      });
                    }}
                    className="h-8 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 font-mono-tabular text-xs font-semibold text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                  <button
                    type="button"
                    onClick={() => setCalOpen(false)}
                    className="h-8 cursor-pointer rounded-lg bg-[var(--primary)] px-3 text-xs font-bold text-[var(--primary-foreground)] transition hover:opacity-90"
                  >
                    {t.calDone}
                  </button>
                </div>
              </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </form>
  );
}
