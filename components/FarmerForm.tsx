"use client";

import type { CompareRequest } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { Sprout, MapPin, Scale, Clock, ArrowRight } from "lucide-react";

interface FarmerFormProps {
  value: CompareRequest;
  onChange: (next: CompareRequest) => void;
  onSubmit: () => void;
  loading?: boolean;
}

const QUANTITY_PRESETS = [250, 500, 1000, 2000];

export function FarmerForm({ value, onChange, onSubmit, loading }: FarmerFormProps) {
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
          Harvest &amp; Dispatch Details
        </h3>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[var(--muted-foreground)]">Quick load:</span>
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Sprout className="h-3.5 w-3.5" /> Crop
          </span>
          <select
            value={value.crop}
            onChange={(e) => onChange({ ...value, crop: e.target.value })}
            className="h-10 cursor-pointer rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
              onChange({ ...value, quantityKg: Math.max(50, Number(e.target.value) || 500) })
            }
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 font-mono-tabular text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> Origin (Madhya Pradesh)
          </span>
          <select
            value={`${value.location.lat},${value.location.lng}`}
            onChange={(e) => {
              const [lat, lng] = e.target.value.split(",").map(Number);
              onChange({ ...value, location: { lat, lng } });
            }}
            className="h-10 cursor-pointer rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
            className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 font-mono-tabular text-sm font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono-tabular text-xs text-[var(--muted-foreground)]">
          {(value.quantityKg / 100).toFixed(2)} quintals · Ranked by Net Earnings after spoilage &amp; transport
        </p>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] shadow-xs transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:opacity-50"
        >
          {loading ? "Calculating..." : "Compare Mandis"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
