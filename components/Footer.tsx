"use client";

import type { CompareMeta } from "@/lib/types";
import { Radio, Database, CloudSun } from "lucide-react";

interface FooterProps {
  meta?: CompareMeta;
}

export function Footer({ meta }: FooterProps) {
  return (
    <footer className="mt-10 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted-foreground)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-[var(--foreground)]">
            AgriTwin — Spoilage-Aware Mandi Intelligence
          </p>
          <p className="mt-0.5">
            Data sources: Agmarknet (data.gov.in), Open-Meteo / IMD, OSRM, &amp; NABCONS 2022
            baseline. Estimates are decision-support projections; actual mandi realizations vary.
          </p>
        </div>

        {meta && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 font-medium">
              {meta.priceSource === "live" ? (
                <Radio className="h-3 w-3 text-emerald-500" />
              ) : (
                <Database className="h-3 w-3 text-amber-500" />
              )}
              Prices: {meta.priceSource} ({meta.priceDate})
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 font-medium">
              <CloudSun className="h-3 w-3 text-sky-500" />
              Weather: {meta.weatherSource}
            </span>
          </div>
        )}
      </div>
    </footer>
  );
}
