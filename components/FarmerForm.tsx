"use client";

import type { CompareRequest } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import {
  Sprout,
  MapPin,
  Scale,
  Clock,
  ArrowRight,
  Search,
  Sparkles,
  Loader2,
} from "lucide-react";

interface FarmerFormProps {
  value: CompareRequest;
  onChange: (next: CompareRequest) => void;
  onSubmit: (override?: CompareRequest) => void;
  loading?: boolean;
}

const QUANTITY_PRESETS = [250, 500, 1000, 2000];

export function FarmerForm({ value, onChange, onSubmit, loading }: FarmerFormProps) {
  const isDynamicSearch = Boolean(value.locationQuery?.trim());

  const handleBhopalDemo = () => {
    const next: CompareRequest = {
      ...value,
      crop: "Tomato",
      state: "Madhya Pradesh",
      quantityKg: 500,
      location: {
        lat: DEFAULT_DEMO_ORIGINS[0].lat,
        lng: DEFAULT_DEMO_ORIGINS[0].lng,
      },
      locationQuery: "",
      tempOffsetC: 0,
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
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold tracking-tight">
          <Sprout className="h-5 w-5 text-[var(--primary)]" />
          Harvest &amp; Dispatch Details
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[var(--muted-foreground)]">Quick load:</span>
          {QUANTITY_PRESETS.map((kg) => (
            <button
              key={kg}
              type="button"
              onClick={() => onChange({ ...value, quantityKg: kg })}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold transition ${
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

      {/* Pan-India City/Pincode Search + 1-Click Bhopal Demo */}
      <div className="mb-4 flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/60 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={value.locationQuery ?? ""}
            onChange={(e) => onChange({ ...value, locationQuery: e.target.value })}
            placeholder="Search Any Indian City or Pincode (Try Nashik, Pune, Kolar, Lucknow...)"
            className="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] pl-9 pr-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBhopalDemo}
            disabled={loading}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--primary)]/40 bg-[var(--secondary)] px-3 text-xs font-bold text-[var(--secondary-foreground)] transition hover:opacity-85 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
            Bhopal Demo
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Sprout className="h-3.5 w-3.5" /> Crop
          </span>
          <select
            value={value.crop}
            onChange={(e) => onChange({ ...value, crop: e.target.value })}
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            <option value="Tomato">Tomato (Perishable)</option>
            <option value="Onion">Onion (Semi-perishable)</option>
            <option value="Potato">Potato (Semi-perishable)</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Scale className="h-3.5 w-3.5" /> Quantity (kg)
          </span>
          <input
            type="number"
            min={50}
            max={5000}
            step={50}
            value={value.quantityKg}
            onChange={(e) =>
              onChange({
                ...value,
                quantityKg: Math.max(50, Number(e.target.value) || 500),
              })
            }
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> MP Preset Origin
          </span>
          <select
            disabled={isDynamicSearch}
            value={`${value.location.lat},${value.location.lng}`}
            onChange={(e) => {
              const [lat, lng] = e.target.value.split(",").map(Number);
              onChange({
                ...value,
                location: { lat, lng },
                locationQuery: "",
                state: "Madhya Pradesh",
              });
            }}
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] disabled:opacity-50"
          >
            {DEFAULT_DEMO_ORIGINS.map((loc) => (
              <option key={loc.name} value={`${loc.lat},${loc.lng}`}>
                {loc.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Dispatch Time
          </span>
          <input
            type="datetime-local"
            value={value.dispatchTime.slice(0, 16)}
            onChange={(e) => onChange({ ...value, dispatchTime: e.target.value })}
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          {loading && isDynamicSearch ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--primary)]" />
              <span>Fetching live Agmarknet mandis &amp; routes...</span>
            </>
          ) : (
            <span>
              {(value.quantityKg / 100).toFixed(2)} quintals · Ranked by Net Earnings
              after spoilage &amp; transport
            </span>
          )}
        </p>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] shadow-xs transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Calculating..." : isDynamicSearch ? "Search & Compare" : "Compare Mandis"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
