"use client";

import type { MandiResult } from "@/lib/types";
import { TrendingUp, Thermometer, Truck, AlertTriangle } from "lucide-react";

interface MandiCardProps {
  mandi: MandiResult;
  isWinner?: boolean;
}

export function MandiCard({ mandi, isWinner }: MandiCardProps) {
  return (
    <div
      className={`rounded-xl border p-4 shadow-xs transition ${
        isWinner
          ? "border-[var(--primary)] bg-[var(--card)] ring-1 ring-[var(--primary)]"
          : "border-[var(--border)] bg-[var(--card)]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center rounded-full bg-[var(--secondary)] px-2 py-0.5 text-xs font-semibold text-[var(--secondary-foreground)]">
            Rank #{mandi.rank}
          </span>
          <h3 className="mt-1 text-base font-bold">{mandi.mandiName}</h3>
          <p className="text-xs text-[var(--muted-foreground)]">
            {mandi.distanceKm.toFixed(1)} km · {mandi.travelHours.toFixed(2)}h transit ·{" "}
            {mandi.tempC}°C
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[var(--muted-foreground)]">Net Earnings</p>
          <p className="text-lg font-extrabold text-[var(--primary)]">
            ₹{mandi.netEarnings.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-[var(--muted)] p-2.5 text-xs">
        <div>
          <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
            <TrendingUp className="h-3 w-3" /> Listed
          </span>
          <p className="font-semibold">₹{mandi.modalPricePerQuintal}/qtl</p>
        </div>
        <div>
          <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
            <AlertTriangle className="h-3 w-3 text-amber-500" /> Spoilage
          </span>
          <p className="font-semibold text-amber-600 dark:text-amber-400">
            -₹{mandi.lossValue.toLocaleString("en-IN")} (
            {(mandi.totalLossFraction * 100).toFixed(1)}%)
          </p>
        </div>
        <div>
          <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
            <Truck className="h-3 w-3" /> Transport
          </span>
          <p className="font-semibold">-₹{mandi.transportCost.toLocaleString("en-IN")}</p>
        </div>
      </div>

      {/* Member 4 will replace this placeholder with a Recharts Waterfall Chart */}
      <div className="mt-3 flex h-24 items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)]">
        <Thermometer className="mr-1.5 h-3.5 w-3.5" />
        Recharts Waterfall Breakdown Placeholder (Member 4)
      </div>
    </div>
  );
}
