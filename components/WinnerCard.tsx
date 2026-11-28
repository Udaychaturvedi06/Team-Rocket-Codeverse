"use client";

import { motion } from "framer-motion";
import type { CompareWinner } from "@/lib/types";
import { StepsWidget } from "@/components/ui/glow-widgets";
import { Award } from "lucide-react";

interface WinnerCardProps {
  winner: CompareWinner;
  earningsCurve?: number[];
  mandiLabels?: string[];
}

export function WinnerCard({ winner, earningsCurve, mandiLabels }: WinnerCardProps) {
  return (
    <motion.div
      key={`${winner.mandiName}-${winner.extraVsNearest}`}
      initial={{ opacity: 0.7, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="glass-surface flex h-full flex-col justify-between gap-4 rounded-2xl border border-[var(--primary)]/45 bg-[var(--secondary)]/70 p-5 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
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

        <p className="text-sm leading-relaxed text-[var(--secondary-foreground)]">
          {winner.explanation}
        </p>
      </div>

      {/* Compact Kisan Price Widget */}
      <div
        className="gw-root w-[138px] shrink-0 self-center sm:w-[152px] sm:self-auto"
        data-active="true"
        style={{ containerType: "inline-size" }}
      >
        <StepsWidget
          seen
          index={0}
          prefix={winner.extraVsNearest > 0 ? "+₹" : "₹"}
          total={winner.extraVsNearest > 0 ? winner.extraVsNearest : 0}
          label={winner.extraVsNearest > 0 ? "vs nearest" : "best local"}
          data={earningsCurve ?? [5919, 6020, 9573, 9802]}
          labels={mandiLabels ?? ["Indore", "Dewas", "Bhopal", "Sehore"]}
        />
      </div>
    </motion.div>
  );
}
