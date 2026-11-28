"use client";

import type { PoolingResult } from "@/lib/types";
import { Users, CheckCircle2, XCircle } from "lucide-react";

interface PoolingPanelProps {
  pooling: PoolingResult;
}

export function PoolingPanel({ pooling }: PoolingPanelProps) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <Users className="h-4 w-4 text-[var(--primary)]" />
          Transport Pooling Simulator ({pooling.targetMandiName})
        </h3>
        <span className="rounded-full bg-[var(--secondary)] px-3 py-0.5 text-xs font-semibold text-[var(--primary)]">
          Save ₹{pooling.userSavings.toLocaleString("en-IN")} · {pooling.utilizationPct}% truck fill
        </span>
      </div>

      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[var(--muted)]">
        <div
          className="h-full bg-[var(--primary)] transition-all"
          style={{ width: `${pooling.utilizationPct}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
        {pooling.vehicleClass}: {pooling.totalLoadKg} / {pooling.vehicleCapacityKg} kg · Solo ₹
        {pooling.userSoloCost} → Pooled ₹{pooling.userPooledCost}
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Matched Pool ({pooling.participants.length})
          </h4>
          <ul className="space-y-1.5 text-xs">
            {pooling.participants.map((p) => (
              <li
                key={p.farmerId}
                className="flex items-center justify-between rounded-lg bg-[var(--muted)] px-2.5 py-1.5"
              >
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {p.name} ({p.village}) · {p.quantityKg} kg
                </span>
                <span className="font-semibold">₹{p.allocatedCost}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Rejected Farmers ({pooling.rejected.length})
          </h4>
          <ul className="space-y-1.5 text-xs">
            {pooling.rejected.map((r) => (
              <li
                key={r.farmerId}
                className="rounded-lg bg-[var(--muted)] px-2.5 py-1.5"
              >
                <div className="flex items-center gap-1.5 font-medium">
                  <XCircle className="h-3.5 w-3.5 text-amber-600" />
                  {r.name} ({r.village}) · {r.quantityKg} kg
                </div>
                <p className="mt-0.5 pl-5 text-[var(--muted-foreground)]">{r.reason}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
