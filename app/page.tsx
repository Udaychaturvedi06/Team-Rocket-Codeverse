"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import type { CompareRequest, CompareResponse } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { SabziMandiCrowdHero } from "@/components/ui/sabzi-mandi-crowd-hero";
import { ScrollStory } from "@/components/ScrollStory";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import { FarmerForm } from "@/components/FarmerForm";
import { MandiCard } from "@/components/MandiCard";
import { WinnerCard } from "@/components/WinnerCard";
import { WhatIfSlider } from "@/components/WhatIfSlider";
import { SpoilageCurveChart } from "@/components/SpoilageCurveChart";
import { PoolingPanel } from "@/components/PoolingPanel";
import { AssumptionsModal } from "@/components/AssumptionsModal";
import RallyWordmarkFooter from "@/components/ui/rally-wordmark-footer";
import { ThemeToggle } from "@/components/ThemeToggle";

const MandiMap = dynamic(
  () => import("@/components/MandiMap").then((mod) => mod.MandiMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-80 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--muted-foreground)]">
        Loading interactive mandi map...
      </div>
    ),
  }
);

export default function HomePage() {
  const [request, setRequest] = useState<CompareRequest>({
    crop: "Tomato",
    state: "Madhya Pradesh",
    quantityKg: 500,
    location: {
      lat: DEFAULT_DEMO_ORIGINS[0].lat,
      lng: DEFAULT_DEMO_ORIGINS[0].lng,
    },
    dispatchTime: "2026-11-28T06:00",
    tempOffsetC: 0,
  });

  const [lang, setLang] = useState<Lang>("en");
  const t = UI_TEXT[lang];
  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sliderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runCompare = useCallback(async (payload: CompareRequest) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || `Compare failed (${res.status})`);
      }
      setData(json as CompareResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load mandi comparison");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runCompare(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTempOffsetChange = (tempOffsetC: number) => {
    const next = { ...request, tempOffsetC };
    setRequest(next);
    if (sliderTimerRef.current) {
      clearTimeout(sliderTimerRef.current);
    }
    sliderTimerRef.current = setTimeout(() => {
      void runCompare(next);
    }, 150);
  };

  const handleQuickHeatwave = () => {
    const next = { ...request, tempOffsetC: 5 };
    setRequest(next);
    void runCompare(next);
    const el = document.getElementById("simulator");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Sticky Minimal Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
            <span className="font-display text-lg font-extrabold tracking-tight">
              AgriTwin
            </span>
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-7 text-xs font-medium text-[var(--muted-foreground)] md:flex"
          >
            <a href="#engine" className="transition hover:text-[var(--foreground)]">
              Spoilage Engine
            </a>
            <a href="#simulator" className="transition hover:text-[var(--foreground)]">
              Live Simulator
            </a>
            <a href="#map" className="transition hover:text-[var(--foreground)]">
              Route Map
            </a>
            <a href="#pooling" className="transition hover:text-[var(--foreground)]">
              Transport Pool
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {data && <AssumptionsModal assumptions={data.assumptions} />}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Sabzi Mandi Crowd Hero & Scroll-Choreographed Story */}
      <SabziMandiCrowdHero
        onQuickHeatwave={handleQuickHeatwave}
        winnerName={data?.winner.mandiName}
        extraVsNearest={data?.winner.extraVsNearest}
      />

      <ScrollStory />

      {/* Live Interactive Decision Workspace */}
      <main id="simulator" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Live Mandi Decision Simulator
            </h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Adjust crop, harvest weight, origin, or ambient heat to watch rankings update.
            </p>
          </div>
          {loading && (
            <span className="font-mono-tabular text-xs font-medium text-[var(--primary)]">
              Recalculating routes &amp; spoilage...
            </span>
          )}
        </div>

        <div className="space-y-6">
          <FarmerForm
            value={request}
            onChange={setRequest}
            onSubmit={() => void runCompare(request)}
            loading={loading}
          />

          {error && (
            <div className="rounded-xl border border-red-400/60 bg-red-500/10 p-3.5 text-sm text-red-600 dark:text-red-300">
              {error}
            </div>
          )}

          {data && (
            <>
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <WinnerCard winner={data.winner} />
                </div>
                <div className="lg:col-span-5">
                  <WhatIfSlider
                    tempOffsetC={request.tempOffsetC ?? 0}
                    onChange={handleTempOffsetChange}
                  />
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {data.results.map((mandi) => (
                  <motion.div
                    key={mandi.mandiId}
                    layout
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  >
                    <MandiCard
                      mandi={mandi}
                      isWinner={mandi.mandiName === data.winner.mandiName}
                    />
                  </motion.div>
                ))}
              </div>

              <div id="map" className="scroll-mt-20">
                <MandiMap
                  origin={request.location}
                  mandis={data.results}
                  winnerMandiName={data.winner.mandiName}
                />
              </div>

              <div id="pooling" className="scroll-mt-20">
                <PoolingPanel pooling={data.pooling} />
              </div>
            </>
          )}
        </div>
            </h1>
            <p className="text-xs text-[var(--muted-foreground)]">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
            aria-label="Toggle language"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold text-[var(--foreground)] shadow-xs transition hover:bg-[var(--secondary)]"
          >
            <span className={lang === "en" ? "text-[var(--primary)]" : "opacity-60"}>
              EN
            </span>
            <span className="opacity-40">|</span>
            <span className={lang === "hi" ? "text-[var(--primary)]" : "opacity-60"}>
              हिंदी
            </span>
          </button>
          {data && <AssumptionsModal assumptions={data.assumptions} />}
          <ThemeToggle />
        </div>
      </header>

      <div className="space-y-5">
        <FarmerForm
          value={request}
          onChange={setRequest}
          onSubmit={(override) => void runCompare(override ?? request)}
          loading={loading}
          lang={lang}
        />

        {error && (
          <div className="rounded-xl border border-red-400 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
            {error}
          </div>
        )}

        {data && (
          <>
            <WinnerCard
              winner={data.winner}
              lang={lang}
              crop={request.crop}
              quantityKg={request.quantityKg}
              bestNetEarnings={data.results[0]?.netEarnings ?? 0}
              poolingSavings={data.pooling.userSavings}
            />

            <WhatIfSlider
              tempOffsetC={request.tempOffsetC ?? 0}
              onChange={handleTempOffsetChange}
              lang={lang}
            />

            {data.results[0] && (
              <SpoilageCurveChart
                crop={request.crop}
                baseTempC={Number(
                  (data.results[0].tempC - (request.tempOffsetC ?? 0)).toFixed(1)
                )}
                winnerMandiName={data.winner.mandiName}
                winnerTravelHours={data.results[0].travelHours}
              />
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {data.results.map((mandi) => (
                <motion.div
                  key={mandi.mandiId}
                  layout
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                >
                  <MandiCard
                    mandi={mandi}
                    isWinner={mandi.mandiName === data.winner.mandiName}
                    meta={data.meta}
                  />
                </motion.div>
              ))}
            </div>

            <MandiMap
              origin={data.meta.resolvedOrigin ?? request.location}
              mandis={data.results}
              winnerMandiName={data.winner.mandiName}
            />

            <PoolingPanel pooling={data.pooling} lang={lang} />
          </>
        )}
      </div>

      </main>

      <RallyWordmarkFooter
        word="agritwin"
        contactLines={
          data
            ? [
                `Prices: ${data.meta.priceSource} (${data.meta.priceDate})`,
                `Weather: ${data.meta.weatherSource}`,
              ]
            : ["Bhopal · Sehore · Raisen", "Team Rocket · Codeverse"]
        }
      />
    </div>
  );
}
