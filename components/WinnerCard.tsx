"use client";

import { motion } from "framer-motion";
import type { CompareWinner } from "@/lib/types";
import { Award, TrendingUp } from "lucide-react";

interface WinnerCardProps {
  winner: CompareWinner;
}

export function WinnerCard({ winner }: WinnerCardProps) {
  return (
    <motion.div
      key={`${winner.mandiName}-${winner.extraVsNearest}`}
      initial={{ opacity: 0.7, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex h-full flex-col justify-between rounded-2xl border border-[var(--primary)]/50 bg-[var(--secondary)] p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-nowrap">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm">
            <Award className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">
              Recommended Mandi
            </p>
            <h3 className="truncate font-display text-xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-2xl">
              {winner.mandiName}
            </h3>
          </div>
        </div>

        <motion.div
          key={winner.extraVsNearest}
          initial={{ scale: 0.94 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-[var(--primary-foreground)] shadow-xs"
        >
          <TrendingUp className="h-4 w-4 shrink-0" />
          <div className="text-right">
            <p className="font-mono-tabular text-lg font-bold leading-none sm:text-xl">
              {winner.extraVsNearest > 0
                ? `+₹${winner.extraVsNearest.toLocaleString("en-IN")}`
                : "Best Local"}
            </p>
            <p className="mt-0.5 text-[11px] font-medium opacity-90">
              {winner.extraVsNearest > 0
                ? "extra vs nearest mandi"
                : "nearest mandi is #1"}
            </p>
          </div>
        </motion.div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[var(--secondary-foreground)]">
        {winner.explanation}
      </p>
    </motion.div>
  );
}
