"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  SUPPORTED_CROPS,
  type CompareRequest,
  type CompareResponse,
  type CropName,
} from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import { SabziMandiCrowdHero } from "@/components/ui/sabzi-mandi-crowd-hero";
import { ScrollStory } from "@/components/ScrollStory";
import { FarmerForm } from "@/components/FarmerForm";
import { MandiCard } from "@/components/MandiCard";
import { WinnerCard } from "@/components/WinnerCard";
import { WhatIfSlider } from "@/components/WhatIfSlider";
import { SpoilageCurveChart } from "@/components/SpoilageCurveChart";
import { PoolingPanel } from "@/components/PoolingPanel";
import { ColdStorageCard } from "@/components/ColdStorageCard";
import { getNearbyColdStorages, resolveCityAndState } from "@/lib/coldStorage";
import { AssumptionsModal } from "@/components/AssumptionsModal";
import { FlightWidget } from "@/components/ui/glow-widgets";
import RallyWordmarkFooter from "@/components/ui/rally-wordmark-footer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AgriTwinLogo } from "@/components/AgriTwinLogo";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Columns2, LayoutGrid, MapPin, Users, Thermometer } from "lucide-react";

const MandiMap = dynamic(
  () => import("@/components/MandiMap").then((mod) => mod.MandiMap),
  {
    ssr: false,
    loading: () => (
      <div className="glass-surface flex h-80 items-center justify-center rounded-2xl border text-xs text-[var(--muted-foreground)]">
        Loading interactive mandi map...
      </div>
    ),
  }
);

type SimTab = "rankings" | "map" | "pooling";
type RankingsView = "split" | "grid";

function getNext0600Ist(): string {
  const nowIst = new Date(Date.now() + 330 * 60 * 1000);
  const target = new Date(nowIst);
  if (nowIst.getUTCHours() >= 6) {
    target.setUTCDate(target.getUTCDate() + 1);
  }
  return `${target.toISOString().slice(0, 10)}T06:00`;
}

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
  const [activeTab, setActiveTab] = useState<SimTab>("rankings");
  const [rankingsView, setRankingsView] = useState<RankingsView>("split");
  const [selectedMandiId, setSelectedMandiId] = useState<string | null>(null);
  const sliderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollOnResultRef = useRef(false);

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
      if (scrollOnResultRef.current) {
        scrollOnResultRef.current = false;
        setTimeout(() => {
          const target =
            document.getElementById("simulator-tabs") ??
            document.getElementById("simulator");
          target?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }
    } catch (err) {
      scrollOnResultRef.current = false;
      setData(null);
      setError(err instanceof Error ? err.message : "Failed to load mandi comparison");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const nextDispatch = getNext0600Ist();
    const params = new URLSearchParams(window.location.search);
    const cropParam = params.get("crop");
    const nextCrop =
      cropParam && (SUPPORTED_CROPS as readonly string[]).includes(cropParam)
        ? (cropParam as CropName)
        : request.crop;

    const next = { ...request, crop: nextCrop, dispatchTime: nextDispatch };
    setRequest(next);
    void runCompare(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToSimulatorTab = useCallback((tab: SimTab) => {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      const target =
        document.getElementById("simulator-tabs") ??
        document.getElementById("simulator");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (hash === "#map") {
        setTimeout(() => scrollToSimulatorTab("map"), 80);
      } else if (hash === "#pooling") {
        setTimeout(() => scrollToSimulatorTab("pooling"), 80);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [scrollToSimulatorTab]);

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

  const selectedMandi =
    data?.results.find((m) => m.mandiId === selectedMandiId) ?? data?.results[0] ?? null;

  const coldStorageOrigin = resolveCityAndState(
    data?.meta.resolvedLocationName,
    request.locationQuery,
    request.state
  );
  const nearbyColdStorages = data
    ? getNearbyColdStorages(coldStorageOrigin.city, coldStorageOrigin.state, 5)
    : [];

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--background)] text-[var(--foreground)]">
      {/* Sticky Frosted Top Navigation */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <AgriTwinLogo loading={loading} />

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-6 text-xs font-medium text-[var(--muted-foreground)] md:flex"
          >
            <a href="#about" className="whitespace-nowrap transition hover:text-[var(--foreground)]">
              {t.navAbout}
            </a>
            <a
              href="#simulator"
              onClick={() => setActiveTab("rankings")}
              className="whitespace-nowrap transition hover:text-[var(--foreground)]"
            >
              {t.navSimulator}
            </a>
            <a
              href="#map"
              onClick={(e) => {
                e.preventDefault();
                window.history.replaceState(null, "", "#map");
                scrollToSimulatorTab("map");
              }}
              className="whitespace-nowrap transition hover:text-[var(--foreground)]"
            >
              {t.navMap}
            </a>
            <a
              href="#pooling"
              onClick={(e) => {
                e.preventDefault();
                window.history.replaceState(null, "", "#pooling");
                scrollToSimulatorTab("pooling");
              }}
              className="whitespace-nowrap transition hover:text-[var(--foreground)]"
            >
              {t.navPooling}
            </a>
            <Link
              href="/crop-advisor"
              className="whitespace-nowrap rounded-full bg-[var(--secondary)] px-2.5 py-1 font-semibold text-[var(--primary)] transition hover:opacity-85"
            >
              {t.navAdvisor}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
              aria-label="Toggle language"
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full bg-[#e7efe2] px-2.5 text-[11px] font-bold text-[#142216] shadow-[4px_4px_10px_#c4d1bd,-4px_-4px_10px_#ffffff] transition hover:scale-[1.02] active:scale-[0.97] dark:bg-[#132017] dark:text-[#eef5ee] dark:shadow-[4px_4px_10px_#070d09,-4px_-4px_10px_#1f3325] sm:h-11 sm:px-3 sm:text-xs"
            >
              <span className={lang === "en" ? "text-[var(--primary)]" : "opacity-60"}>
                EN
              </span>
              <span className="opacity-40">|</span>
              <span className={lang === "hi" ? "text-[var(--primary)]" : "opacity-60"}>
                हिंदी
              </span>
            </button>
            {data && <AssumptionsModal assumptions={data.assumptions} lang={lang} />}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Sabzi Mandi Crowd Hero & Scroll-Choreographed Story */}
      <SabziMandiCrowdHero
        onQuickHeatwave={handleQuickHeatwave}
        winnerName={data?.winner.mandiName}
        extraVsNearest={data?.winner.extraVsNearest}
        lang={lang}
      />

      <ScrollStory lang={lang} />

      {/* Live Interactive Decision Workspace */}
      <div className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -left-24 top-8 h-[460px] w-[560px] rounded-full opacity-45 dark:opacity-30"
            style={{ background: "radial-gradient(circle, rgba(52,211,153,0.55) 0%, rgba(5,150,105,0.22) 45%, transparent 70%)" }}
          />
          <div
            className="absolute -right-20 top-[28%] h-[500px] w-[500px] rounded-full opacity-40 dark:opacity-25"
            style={{ background: "radial-gradient(circle, rgba(251,191,36,0.55) 0%, rgba(217,119,6,0.2) 48%, transparent 70%)" }}
          />
          <div
            className="absolute left-[20%] bottom-[-60px] h-[440px] w-[560px] rounded-full opacity-40 dark:opacity-25"
            style={{ background: "radial-gradient(circle, rgba(56,189,248,0.5) 0%, rgba(2,132,199,0.2) 45%, transparent 70%)" }}
          />
        </div>

        <main id="simulator" className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
                {t.simTitle}
              </h2>
              <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
                {t.subtitle} · {t.simSub}
              </p>
              {data && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono-tabular text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold ${
                      data.meta.priceSource === "cache"
                        ? "border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                        : "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {data.meta.priceSource === "cache"
                      ? `${t.cachedPricesBadge} (${data.meta.priceDate})`
                      : `${t.snapshotPricesBadge} (${data.meta.priceDate})`}
                  </span>
                  {data.meta.weatherSource === "fallback" && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/12 px-2.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                      <Thermometer className="h-3 w-3" />
                      {t.fallbackTempBadge}
                    </span>
                  )}
                </div>
              )}
            </div>
            {loading && (
              <span className="font-mono-tabular text-xs font-medium text-[var(--primary)]">
                {t.recalculating}
              </span>
            )}
          </div>

          <div className="space-y-6">
            <FarmerForm
              value={request}
              onChange={setRequest}
              onSubmit={(override) => {
                scrollOnResultRef.current = true;
                void runCompare(override ?? request);
              }}
              loading={loading}
              lang={lang}
            />

            {error && (
              <div className="rounded-xl border border-red-400/60 bg-red-500/10 p-3.5 text-sm text-red-600 dark:text-red-300">
                {error}
              </div>
            )}

            {data && (
              <>
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <WinnerCard
                      winner={data.winner}
                      earningsCurve={data.results.slice().reverse().map((m) => m.netEarnings)}
                      mandiLabels={data.results
                        .slice()
                        .reverse()
                        .map((m) => m.mandiName.split(" ")[0])}
                      lang={lang}
                      crop={request.crop}
                      quantityKg={request.quantityKg}
                      bestNetEarnings={data.results[0]?.netEarnings ?? 0}
                      poolingSavings={data.pooling.userSavings}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <WhatIfSlider
                      tempOffsetC={request.tempOffsetC ?? 0}
                      baseTempC={
                        data.results[0]
                          ? data.results[0].tempC - (request.tempOffsetC ?? 0)
                          : 26.3
                      }
                      onChange={handleTempOffsetChange}
                      lang={lang}
                    />
                  </div>
                </div>

                {data.results[0] && (
                  <SpoilageCurveChart
                    crop={request.crop}
                    baseTempC={Number(
                      (data.results[0].tempC - (request.tempOffsetC ?? 0)).toFixed(1)
                    )}
                    winnerMandiName={data.winner.mandiName}
                    winnerTravelHours={data.results[0].travelHours}
                    lang={lang}
                  />
                )}

                {/* Clean Segmented Glass View Tabs */}
                <div
                  id="simulator-tabs"
                  className="flex scroll-mt-20 flex-wrap items-center justify-between gap-3 pt-2"
                >
                  <div
                    role="tablist"
                    aria-label="Simulator views"
                    className="glass-surface flex w-full flex-wrap rounded-xl border p-1 sm:inline-flex sm:w-auto sm:flex-nowrap"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "rankings"}
                      onClick={() => setActiveTab("rankings")}
                      className={`relative inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] sm:flex-none sm:gap-2 sm:px-4 ${
                        activeTab === "rankings"
                          ? "text-[var(--primary-foreground)]"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {activeTab === "rankings" && (
                        <motion.span
                          layoutId="sim-tab-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-[var(--primary)] shadow-xs"
                        />
                      )}
                      <BarChart3 className="relative z-10 h-3.5 w-3.5 shrink-0" />
                      <span className="relative z-10">{t.tabRankings} ({data.results.length})</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "map"}
                      onClick={() => setActiveTab("map")}
                      className={`relative inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] sm:flex-none sm:gap-2 sm:px-4 ${
                        activeTab === "map"
                          ? "text-[var(--primary-foreground)]"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {activeTab === "map" && (
                        <motion.span
                          layoutId="sim-tab-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-[var(--primary)] shadow-xs"
                        />
                      )}
                      <MapPin className="relative z-10 h-3.5 w-3.5 shrink-0" />
                      <span className="relative z-10">{t.tabMap}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "pooling"}
                      onClick={() => setActiveTab("pooling")}
                      className={`relative inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] sm:w-auto sm:gap-2 sm:px-4 ${
                        activeTab === "pooling"
                          ? "text-[var(--primary-foreground)]"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {activeTab === "pooling" && (
                        <motion.span
                          layoutId="sim-tab-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-[var(--primary)] shadow-xs"
                        />
                      )}
                      <Users className="relative z-10 h-3.5 w-3.5 shrink-0" />
                      <span className="relative z-10">
                        {t.tabPooling} ({t.saves} ₹{data.pooling.userSavings.toLocaleString("en-IN")})
                      </span>
                    </button>
                  </div>

                  {activeTab === "rankings" && (
                    <div
                      role="group"
                      aria-label="Rankings layout"
                      className="glass-surface inline-flex rounded-xl border p-1"
                    >
                      <button
                        type="button"
                        onClick={() => setRankingsView("split")}
                        aria-pressed={rankingsView === "split"}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          rankingsView === "split"
                            ? "text-[var(--primary-foreground)]"
                            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {rankingsView === "split" && (
                          <motion.span
                            layoutId="rankings-view-pill"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-lg bg-[var(--primary)] shadow-xs"
                          />
                        )}
                        <Columns2 className="relative z-10 h-3.5 w-3.5" />
                        <span className="relative z-10">{t.viewSplit}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRankingsView("grid")}
                        aria-pressed={rankingsView === "grid"}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          rankingsView === "grid"
                            ? "text-[var(--primary-foreground)]"
                            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {rankingsView === "grid" && (
                          <motion.span
                            layoutId="rankings-view-pill"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-lg bg-[var(--primary)] shadow-xs"
                          />
                        )}
                        <LayoutGrid className="relative z-10 h-3.5 w-3.5" />
                        <span className="relative z-10">{t.viewGrid}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Tab Content with Smooth Tab Transition */}
                <AnimatePresence mode="wait">
                  {activeTab === "rankings" && (
                    <motion.div
                      key="tab-rankings"
                      initial={{ opacity: 0, y: 14, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.99 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <AnimatePresence mode="wait">
                        {rankingsView === "split" ? (
                          <motion.div
                            key="rankings-split"
                            initial={{ opacity: 0, y: 12, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.99 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            className="grid items-start gap-6 lg:grid-cols-12"
                          >
                            {/* Left: Clean Ranked Mandi List */}
                            <div className="space-y-3 lg:col-span-5">
                              {data.results.map((mandi) => {
                                const isSelected = selectedMandi?.mandiId === mandi.mandiId;
                                const isWinner = mandi.mandiName === data.winner.mandiName;
                                return (
                                  <motion.button
                                    key={mandi.mandiId}
                                    type="button"
                                    whileHover={{ x: 3 }}
                                    whileTap={{ scale: 0.985 }}
                                    onClick={() => setSelectedMandiId(mandi.mandiId)}
                                    className={`glass-surface relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors ${
                                      isSelected
                                        ? "border-[var(--primary)]"
                                        : "hover:border-[var(--muted-foreground)]/40"
                                    }`}
                                  >
                                    {isSelected && (
                                      <motion.span
                                        layoutId="mandi-active-ring"
                                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                                        className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-[var(--primary)]/40"
                                      />
                                    )}
                                    <div className="relative z-10 min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`rounded-full px-2 py-0.5 font-mono-tabular text-[11px] font-bold ${
                                            isWinner
                                              ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                                              : "bg-[var(--secondary)] text-[var(--secondary-foreground)]"
                                          }`}
                                        >
                                          #{mandi.rank}
                                        </span>
                                        <span className="truncate text-sm font-bold text-[var(--foreground)]">
                                          {mandi.mandiName}
                                        </span>
                                      </div>
                                      <p className="mt-1.5 flex items-center gap-2 font-mono-tabular text-xs text-[var(--muted-foreground)]">
                                        <span>{mandi.distanceKm.toFixed(1)} km</span>
                                        <span>·</span>
                                        <span>{mandi.travelHours.toFixed(1)}h</span>
                                        <span>·</span>
                                        <span className="inline-flex items-center gap-0.5">
                                          <Thermometer className="h-3 w-3 text-amber-500" />
                                          {mandi.tempC}°C
                                        </span>
                                      </p>
                                    </div>

                                    <div className="relative z-10 shrink-0 text-right">
                                      <p className="font-mono-tabular text-lg font-bold text-[var(--primary)]">
                                        ₹{mandi.netEarnings.toLocaleString("en-IN")}
                                      </p>
                                      <p className="font-mono-tabular text-[11px] text-amber-600 dark:text-amber-400">
                                        -{(mandi.totalLossFraction * 100).toFixed(1)}% {t.lossLabel}
                                      </p>
                                    </div>
                                  </motion.button>
                                );
                              })}
                            </div>

                            {/* Right: Selected Mandi Deep-Dive with Smooth City Switch Animation */}
                            <div className="lg:col-span-7">
                              <AnimatePresence mode="wait">
                                {selectedMandi && (
                                  <motion.div
                                    key={selectedMandi.mandiId}
                                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                                    animate={{ opacity: 1, x: 0, scale: 1 }}
                                    exit={{ opacity: 0, x: -14, scale: 0.985 }}
                                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                  >
                                    <MandiCard
                                      mandi={selectedMandi}
                                      isWinner={selectedMandi.mandiName === data.winner.mandiName}
                                      lang={lang}
                                    />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="rankings-grid"
                            initial={{ opacity: 0, y: 12, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.99 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            className="grid gap-5 md:grid-cols-2"
                          >
                            {data.results.map((mandi, idx) => (
                              <motion.div
                                key={mandi.mandiId}
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.22,
                                  delay: idx * 0.04,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                              >
                                <MandiCard
                                  mandi={mandi}
                                  isWinner={mandi.mandiName === data.winner.mandiName}
                                  lang={lang}
                                />
                              </motion.div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}

                  {activeTab === "map" && (
                    <motion.div
                      key="tab-map"
                      initial={{ opacity: 0, y: 14, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.99 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-5"
                    >
                      <div
                        className="gw-root mx-auto w-full max-w-[330px]"
                        data-active="true"
                        style={{ containerType: "inline-size" }}
                      >
                        <FlightWidget
                          seen
                          index={0}
                          from={{ code: "FRM", city: "Farm Origin" }}
                          to={{
                            code: data.winner.mandiName.slice(0, 3).toUpperCase(),
                            city: data.winner.mandiName.split(" ")[0],
                          }}
                          departure="6:00 AM"
                          arrival={`${(6 + (data.results[0]?.travelHours ?? 0.6)).toFixed(1)} AM`}
                          duration={`${(data.results[0]?.distanceKm ?? 36.4).toFixed(1)} KM`}
                          day="Today"
                          gate={`${data.results[0]?.tempC ?? 26}°C`}
                        />
                      </div>
                      <MandiMap
                        origin={data.meta.resolvedOrigin ?? request.location}
                        mandis={data.results}
                        winnerMandiName={data.winner.mandiName}
                      />
                    </motion.div>
                  )}

                  {activeTab === "pooling" && (
                    <motion.div
                      key="tab-pooling"
                      initial={{ opacity: 0, y: 14, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.99 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <PoolingPanel pooling={data.pooling} lang={lang} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <ColdStorageCard
                  units={nearbyColdStorages}
                  city={coldStorageOrigin.city}
                  state={coldStorageOrigin.state}
                  lang={lang}
                />
              </>
            )}
          </div>
        </main>
      </div>

      <RallyWordmarkFooter
        word="agritwin"
        crop={request.crop}
        lang={lang}
        contactLines={["Pan-India Mandi Intelligence", "Team Rocket · Codeverse"]}
      />
    </div>
  );
}
