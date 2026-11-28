"use client";

import type { CompareMeta } from "@/lib/types";

interface FooterProps {
  meta?: CompareMeta;
}

export function Footer({ meta }: FooterProps) {
  return (
    <footer className="mt-8 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted-foreground)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>
          AgriTwin — Spoilage-Aware Mandi Intelligence (Decision-Support MVP). All modelled
          parameters are disclosed in Model Assumptions.
        </p>
        {meta && (
          <p>
            Prices: <span className="font-medium">{meta.priceSource}</span> ({meta.priceDate}) ·
            Weather: <span className="font-medium">{meta.weatherSource}</span>
          </p>
        )}
      </div>
    </footer>
  );
}
