"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const STAGES = [
  {
    step: "01",
    title: "Realized Mandi Price",
    metric: "₹/quintal",
    detail:
      "Pulls live Agmarknet modal rates (with verified MP snapshot fallback) across regional mandis instead of relying on stale hearsay.",
  },
  {
    step: "02",
    title: "Q10 Biological Spoilage",
    metric: "1 - e^(-k·t·Q10^ΔT)",
    detail:
      "Combines NABCONS 2022 post-harvest baselines with Open-Meteo ambient transit temperatures to quantify heat-driven weight and quality loss.",
  },
  {
    step: "03",
    title: "OSRM Route & Shared Freight",
    metric: "Net ₹",
    detail:
      "Calculates actual road hours and matches nearby farmers within 18 km detours into shared tempos and trucks to slash per-kg freight.",
  },
];

export function ScrollStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 45%"],
  });

  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      ref={sectionRef}
      id="engine"
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--background)] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 50% 60% at 20% 65%, rgba(34, 197, 94, 0.22), transparent 70%), radial-gradient(ellipse 45% 55% at 82% 45%, rgba(245, 158, 11, 0.18), transparent 70%)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-4xl">
              From harvest gate to net realization.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--muted-foreground)]">
            Every rupee lost to heat or empty truck space changes which mandi wins.
          </p>
        </div>

        {/* Scroll-linked registration progress bar */}
        <div className="mt-8 h-px w-full overflow-hidden bg-[var(--border)]">
          <motion.div
            style={{ width: progressWidth }}
            className="h-full bg-[var(--primary)]"
          />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3 md:gap-8">
          {STAGES.map((stage, idx) => (
            <motion.div
              key={stage.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.45,
                delay: idx * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="glass-surface flex flex-col justify-between rounded-2xl border p-6"
            >
              <div>
                <div className="flex items-center justify-between font-mono-tabular text-xs">
                  <span className="font-bold text-[var(--primary)]">{stage.step}</span>
                  <span className="text-[var(--muted-foreground)]">{stage.metric}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold tracking-tight text-[var(--foreground)]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {stage.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
