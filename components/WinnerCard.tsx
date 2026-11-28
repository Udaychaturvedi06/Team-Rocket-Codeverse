"use client";

import type { CompareWinner } from "@/lib/types";
import { Award } from "lucide-react";

interface WinnerCardProps {
  winner: CompareWinner;
}

export function WinnerCard({ winner }: WinnerCardProps) {
  return (
    <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--secondary)] p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
              Recommended Mandi (Best Net Earnings)
            </p>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              {winner.mandiName}
            </h2>
          </div>
        </div>
        <span className="rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-semibold text-[var(--primary-foreground)]">
          +₹{winner.extraVsNearest.toLocaleString("en-IN")} vs nearest
        </span>
      </div>
      <p className="mt-2.5 text-sm text-[var(--secondary-foreground)]">
        {winner.explanation}
      </p>
    </div>
  );
}
