"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PoolingResult } from "@/lib/types";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import {
  Users,
  CheckCircle2,
  XCircle,
  Truck,
  ChevronDown,
  ChevronUp,
  PiggyBank,
} from "lucide-react";

interface PoolingPanelProps {
  pooling: PoolingResult;
  lang?: Lang;
}

export function PoolingPanel({ pooling, lang = "en" }: PoolingPanelProps) {
  const t = UI_TEXT[lang];
  const [showRejected, setShowRejected] = useState(true);

  const soloPct = pooling.userSoloCost > 0 ? 100 : 0;
  const pooledPct =
    pooling.userSoloCost > 0
      ? Math.min(100, Math.round((pooling.userPooledCost / pooling.userSoloCost) * 100))
      : 0;

  return (
    <div className="glass-surface rounded-2xl border border-[var(--border)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
            <Users className="h-5 w-5 text-[var(--primary)]" />
            {t.poolingTitle}
          </h3>
          <p className="font-mono-tabular text-xs text-[var(--muted-foreground)]">
            {pooling.targetMandiName} ·{" "}
            {pooling.vehicleList?.length ? pooling.vehicleList.join(" + ") : pooling.vehicleClass}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-3.5 py-1 font-mono-tabular text-xs font-bold text-[var(--primary-foreground)]">
          <PiggyBank className="h-3.5 w-3.5" />
          {t.youSave} ₹{pooling.userSavings.toLocaleString("en-IN")}
        </span>
      </div>

      {/* Truck Fill & Solo vs Pooled Cost Bars */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="glass-inset rounded-xl p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-[var(--primary)]" />
              {t.truckFill}
            </span>
            <span className="font-mono-tabular">
              {pooling.totalLoadKg.toLocaleString("en-IN")} /{" "}
              {pooling.vehicleCapacityKg.toLocaleString("en-IN")} kg ({pooling.utilizationPct}%)
            </span>
          </div>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[var(--background)]">
            <div
              className="h-full rounded-full bg-[var(--primary)] transition-all duration-300"
              style={{ width: `${pooling.utilizationPct}%` }}
            />
          </div>
        </div>

        <div className="glass-inset rounded-xl p-3.5 text-xs">
          <p className="font-semibold">{t.soloVsPooled}</p>
          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-12 text-[var(--muted-foreground)]">{t.solo}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--background)]">
                <div
                  className="h-full rounded-full bg-rose-500/80"
                  style={{ width: `${soloPct}%` }}
                />
              </div>
              <span className="w-16 text-right font-mono-tabular font-bold">
                ₹{pooling.userSoloCost.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-12 text-[var(--muted-foreground)]">{t.pooled}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--background)]">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${pooledPct}%` }}
                />
              </div>
              <span className="w-16 text-right font-mono-tabular font-bold text-emerald-600 dark:text-emerald-400">
                ₹{pooling.userPooledCost.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Matched & Rejected Lists */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
            {t.matchedPool} ({pooling.participants.length} {t.farmersUnit})
          </h4>
          <ul className="space-y-2 text-xs">
            {pooling.participants.map((p) => (
              <li
                key={p.farmerId}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">
                      {p.name} ({p.village})
                    </p>
                    <p className="font-mono-tabular text-[11px] text-[var(--muted-foreground)]">
                      {p.quantityKg} kg · {p.detourKm > 0 ? `+${p.detourKm} km detour` : "Origin"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono-tabular font-bold">
                    ₹{p.allocatedCost.toLocaleString("en-IN")}
                  </p>
                  <p className="font-mono-tabular text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    Saves ₹{p.savings.toLocaleString("en-IN")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowRejected((prev) => !prev)}
            className="mb-2 flex w-full cursor-pointer items-center justify-between rounded-lg py-1 text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
          >
            <span>
              {t.rejectedFarmers} ({pooling.rejected.length})
            </span>
            {showRejected ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          <AnimatePresence mode="wait">
            {showRejected ? (
              <motion.ul
                key="rejected-open"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2 overflow-hidden text-xs"
              >
                {pooling.rejected.map((r) => (
                  <li
                    key={r.farmerId}
                    className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/60 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 font-semibold text-[var(--foreground)]">
                      <XCircle className="h-4 w-4 shrink-0 text-amber-500" />
                      <span>
                        {r.name} ({r.village}) · {r.quantityKg} kg {r.crop}
                      </span>
                    </div>
                    <p className="mt-0.5 pl-6 text-[11px] text-[var(--muted-foreground)]">
                      {r.reason}
                    </p>
                  </li>
                ))}
              </motion.ul>
            ) : (
              <motion.p
                key="rejected-closed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-dashed border-[var(--border)] px-3 py-3 text-xs text-[var(--muted-foreground)]"
              >
                {pooling.rejected.length} nearby farmers excluded due to crop compatibility,
                dispatch window, or detour limit (&gt;18 km). Click above to inspect reasons.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
