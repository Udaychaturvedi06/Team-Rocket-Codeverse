"use client";

import type { CompareRequest, CropName } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { CROP_LABELS, UI_TEXT, type Lang } from "@/lib/i18n";
import {
  Sprout,
  Scale,
  Clock,
  ArrowRight,
  Search,
  Loader2,
  MapPin,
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

export function FarmerForm({
  value,
  onChange,
  onSubmit,
  loading,
  lang = "en",
}: FarmerFormProps) {
  const t = UI_TEXT[lang];
  const isDynamicSearch = Boolean(value.locationQuery?.trim());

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
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-bold tracking-tight">
          <Sprout className="h-5 w-5 text-[var(--primary)]" />
          {t.formTitle}
        </h3>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[var(--muted-foreground)]">{t.quickLoad}</span>
          {QUANTITY_PRESETS.map((kg) => (
            <button
              key={kg}
              type="button"
              onClick={() => onChange({ ...value, quantityKg: kg })}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-mono-tabular text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                value.quantityKg === kg
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:opacity-80"
              }`}
            >
              {kg} kg
            </button>
          ))}
        </div>
      </div>

      {/* Unified City / Pincode Search + Quick-Pick Pills */}
      <div className="mb-4 space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--muted)]/60 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={value.locationQuery ?? ""}
            onChange={(e) => onChange({ ...value, locationQuery: e.target.value })}
            placeholder={t.searchPlaceholder}
            aria-label="Search any Indian city or pincode"
            className="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] pl-9 pr-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
            <MapPin className="h-3 w-3" /> Quick cities:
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
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                  isActive
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:opacity-85"
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Sprout className="h-3.5 w-3.5" /> {t.crop}
          </span>
          <select
            value={value.crop}
            onChange={(e) => onChange({ ...value, crop: e.target.value as CropName })}
            className="h-10 cursor-pointer rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Scale className="h-3.5 w-3.5" /> {t.quantity}
          </span>
          <input
            type="number"
            min={50}
            max={50000}
            step={50}
            value={value.quantityKg}
            onChange={(e) =>
              onChange({
                ...value,
                quantityKg: Math.max(50, Number(e.target.value) || 500),
              })
            }
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 font-mono-tabular text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {t.dispatchTime}
          </span>
          <input
            type="datetime-local"
            value={value.dispatchTime.slice(0, 16)}
            onChange={(e) => onChange({ ...value, dispatchTime: e.target.value })}
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 font-mono-tabular text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-mono-tabular text-xs text-[var(--muted-foreground)]">
          {loading && isDynamicSearch ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--primary)]" />
              <span>{t.fetchingLive}</span>
            </>
          ) : (
            <span>
              {(value.quantityKg / 100).toFixed(2)} quintals · {t.winnerTag}
            </span>
          )}
        </p>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] shadow-xs transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:opacity-50"
        >
          {loading ? t.calculatingBtn : isDynamicSearch ? t.searchCompareBtn : t.compareBtn}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
