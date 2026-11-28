"use client";

import type { LatLng, MandiResult } from "@/lib/types";
import { MapPin } from "lucide-react";

interface MandiMapProps {
  origin: LatLng;
  mandis: MandiResult[];
  winnerMandiName?: string;
}

export function MandiMap({ origin, mandis, winnerMandiName }: MandiMapProps) {
  // Member 4 will implement interactive Leaflet map here (loaded via dynamic ssr: false in app/page.tsx)
  return (
    <div className="flex h-72 flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <MapPin className="h-4 w-4 text-[var(--primary)]" />
          Mandi Route Map (Leaflet Placeholder — Member 4)
        </h3>
        <span className="text-xs text-[var(--muted-foreground)]">
          Origin: {origin.lat.toFixed(2)}, {origin.lng.toFixed(2)}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--muted)]/50 p-4 text-center text-xs text-[var(--muted-foreground)]">
        <p className="font-medium text-[var(--foreground)]">
          {mandis.length} Mandis plotted · Winner: {winnerMandiName ?? "—"}
        </p>
        <p className="mt-1">
          Interactive Leaflet map with route lines &amp; popups will render here.
        </p>
      </div>
    </div>
  );
}
