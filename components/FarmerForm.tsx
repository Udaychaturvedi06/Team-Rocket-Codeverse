"use client";

import type { CompareRequest } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { Sprout, MapPin, Scale, Clock } from "lucide-react";

interface FarmerFormProps {
  value: CompareRequest;
  onChange: (next: CompareRequest) => void;
  onSubmit: () => void;
  loading?: boolean;
}

export function FarmerForm({ value, onChange, onSubmit, loading }: FarmerFormProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Sprout className="h-4 w-4 text-[var(--primary)]" />
          Harvest &amp; Dispatch Details
        </h2>
        <span className="rounded-full bg-[var(--secondary)] px-2.5 py-0.5 text-xs font-medium text-[var(--secondary-foreground)]">
          Phase 0 Shell
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--muted-foreground)]">
          Crop
          <select
            value={value.crop}
            onChange={(e) => onChange({ ...value, crop: e.target.value })}
            className="h-9 rounded-lg border border-[var(--input)] bg-[var(--background)] px-2.5 text-sm text-[var(--foreground)]"
          >
            <option value="Tomato">Tomato</option>
            <option value="Onion">Onion</option>
            <option value="Potato">Potato</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--muted-foreground)]">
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
              onChange({ ...value, quantityKg: Number(e.target.value) || 500 })
            }
            className="h-9 rounded-lg border border-[var(--input)] bg-[var(--background)] px-2.5 text-sm text-[var(--foreground)]"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> Origin (MP)
          </span>
          <select
            value={`${value.location.lat},${value.location.lng}`}
            onChange={(e) => {
              const [lat, lng] = e.target.value.split(",").map(Number);
              onChange({ ...value, location: { lat, lng } });
            }}
            className="h-9 rounded-lg border border-[var(--input)] bg-[var(--background)] px-2.5 text-sm text-[var(--foreground)]"
          >
            {DEFAULT_DEMO_ORIGINS.map((loc) => (
              <option key={loc.name} value={`${loc.lat},${loc.lng}`}>
                {loc.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Dispatch Time
          </span>
          <input
            type="datetime-local"
            value={value.dispatchTime.slice(0, 16)}
            onChange={(e) => onChange({ ...value, dispatchTime: e.target.value })}
            className="h-9 rounded-lg border border-[var(--input)] bg-[var(--background)] px-2.5 text-sm text-[var(--foreground)]"
          />
        </label>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-9 items-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)] transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Comparing Mandis..." : "Compare Mandis"}
        </button>
      </div>
    </form>
  );
}
