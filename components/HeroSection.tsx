"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { CompareResponse } from "@/lib/types";
import { ArrowDown, Flame, Leaf } from "lucide-react";

interface HeroSectionProps {
  data: CompareResponse | null;
  crop: string;
  quantityKg: number;
  onQuickHeatwave: () => void;
}

export function HeroSection({
  data,
  crop,
  quantityKg,
  onQuickHeatwave,
}: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const horizonY = useTransform(scrollYProgress, [0, 1], ["0%", "24%"]);
  const cardY = useTransform(scrollYProgress, [0, 1], ["0px", "-32px"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  const topMandi = data?.results?.[0];
  const extraGain = data?.winner?.extraVsNearest ?? 0;
  const poolSavings = data?.pooling?.userSavings ?? 0;

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--background)]"
    >
      {/* Thermal radial horizon & 96px architectural grid */}
      <motion.div
        style={{ y: horizonY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 74% 88%, rgba(245, 158, 11, 0.19), transparent 65%), radial-gradient(ellipse 60% 45% at 20% 18%, rgba(34, 197, 94, 0.15), transparent 60%)",
          }}
        />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Kinetic Editorial Headline */}
          <motion.div style={{ opacity: textOpacity }} className="lg:col-span-7">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl font-extrabold leading-[0.94] tracking-[-0.04em] text-[var(--foreground)] sm:text-6xl lg:text-[4.6rem]"
            >
              SELL WHERE
              <br />
              NET EARNINGS
              <br />
              <span className="text-[var(--primary)]">SURVIVE</span> HEAT.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg"
            >
              Nearest mandi isn&apos;t richest mandi. AgriTwin models Q10 biological
              spoilage, OSRM transit time, and shared truck pooling across Madhya
              Pradesh in real time.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#simulator"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-[var(--primary-foreground)] shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                Launch Mandi Simulator
                <ArrowDown className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onQuickHeatwave}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-5 text-sm font-semibold text-[var(--foreground)] transition hover:border-amber-500/60 hover:text-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                <Flame className="h-4 w-4 text-amber-500" />
                +5°C Heatwave Stress Test
              </button>
            </motion.div>
          </motion.div>

          {/* Right: Live Telemetry Proof Card */}
          <motion.div
            style={{ y: cardY }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-[var(--primary)]/30 bg-[var(--card)]/90 p-6 shadow-xl backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-[0.08em] text-amber-500">
                  Live Snapshot · {quantityKg} kg {crop}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--primary)]">
                  <Leaf className="h-3.5 w-3.5" />
                  MP Engine
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono-tabular text-4xl font-bold tracking-tight text-[var(--primary)] sm:text-5xl">
                  {data
                    ? extraGain > 0
                      ? `+₹${extraGain.toLocaleString("en-IN")}`
                      : `₹${(topMandi?.netEarnings ?? 0).toLocaleString("en-IN")}`
                    : "—"}
                </span>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {extraGain > 0 ? "extra vs nearest mandi" : "top net realization"}
                </span>
              </div>

              <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--muted-foreground)]">Recommended</span>
                  <strong className="font-semibold text-[var(--foreground)]">
                    {data ? `${data.winner.mandiName} (#1)` : "Calculating..."}
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--muted-foreground)]">Q10 Transit Loss</span>
                  <strong className="font-mono-tabular font-semibold text-[var(--foreground)]">
                    {topMandi
                      ? `${(topMandi.totalLossFraction * 100).toFixed(1)}% at ${topMandi.tempC}°C`
                      : "—"}
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--muted-foreground)]">Pool Savings</span>
                  <strong className="font-mono-tabular font-semibold text-[var(--primary)]">
                    {data ? `₹${poolSavings.toLocaleString("en-IN")} / trip` : "—"}
                  </strong>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Telemetry Strip */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 font-mono-tabular text-[11px] tracking-wider text-[var(--muted-foreground)]">
          <span>MADHYA PRADESH · AGMARKNET + OPEN-METEO + OSRM</span>
          <span>SCROLL TO EXPLORE ENGINE ↓</span>
        </div>
      </div>
    </section>
  );
}
