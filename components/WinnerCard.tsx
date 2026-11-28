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
      className="rounded-2xl border-2 border-[var(--primary)]/50 bg-[var(--secondary)] p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Recommended Mandi (Highest Net Earnings)
            </p>
            <h2 className="text-xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-2xl">
              {winner.mandiName}
            </h2>
          </div>
        </div>

        <motion.div
          key={winner.extraVsNearest}
          initial={{ scale: 0.92 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
          className="flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-[var(--primary-foreground)] shadow-xs"
        >
          <TrendingUp className="h-5 w-5" />
          <div className="text-right">
            <p className="text-lg font-extrabold leading-none sm:text-xl">
              {winner.extraVsNearest > 0
                ? `+₹${winner.extraVsNearest.toLocaleString("en-IN")}`
                : "₹0"}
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
