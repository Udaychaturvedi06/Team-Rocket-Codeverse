"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import type { CompareRequest, CompareResponse } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { SabziMandiCrowdHero } from "@/components/ui/sabzi-mandi-crowd-hero";
import { ScrollStory } from "@/components/ScrollStory";
import { FarmerForm } from "@/components/FarmerForm";
import { MandiCard } from "@/components/MandiCard";
import { WinnerCard } from "@/components/WinnerCard";
import { WhatIfSlider } from "@/components/WhatIfSlider";
import { PoolingPanel } from "@/components/PoolingPanel";
import { AssumptionsModal } from "@/components/AssumptionsModal";
import { FlightWidget } from "@/components/ui/glow-widgets";
import RallyWordmarkFooter from "@/components/ui/rally-wordmark-footer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AgriTwinLogo } from "@/components/AgriTwinLogo";
import { BarChart3, MapPin, Users, Thermometer } from "lucide-react";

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

  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SimTab>("rankings");
  const [selectedMandiId, setSelectedMandiId] = useState<string | null>(null);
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
      if (!res.ok) {
        throw new Error(`Compare failed (${res.status})`);
      }
      const json: CompareResponse = await res.json();
      setData(json);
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

  const selectedMandi =
    data?.results.find((m) => m.mandiId === selectedMandiId) ?? data?.results[0] ?? null;

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--background)] text-[var(--foreground)]">
      {/* Sticky Frosted Top Navigation */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <AgriTwinLogo loading={loading} />

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-7 text-xs font-medium text-[var(--muted-foreground)] md:flex"
          >
            <a href="#engine" className="transition hover:text-[var(--foreground)]">
              Spoilage Engine
            </a>
            <a
              href="#simulator"
              onClick={() => setActiveTab("rankings")}
              className="transition hover:text-[var(--foreground)]"
            >
              Live Simulator
            </a>
            <a
              href="#simulator"
              onClick={() => setActiveTab("map")}
              className="transition hover:text-[var(--foreground)]"
            >
              Route Map
            </a>
            <a
              href="#simulator"
              onClick={() => setActiveTab("pooling")}
              className="transition hover:text-[var(--foreground)]"
            >
              Transport Pool
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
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
      <div className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -left-24 top-8 h-[460px] w-[560px] rounded-full opacity-55 blur-3xl dark:opacity-35"
            style={{ background: "radial-gradient(circle, #34d399 0%, #059669 45%, transparent 72%)" }}
          />
          <div
            className="absolute -right-20 top-[28%] h-[500px] w-[500px] rounded-full opacity-50 blur-3xl dark:opacity-30"
            style={{ background: "radial-gradient(circle, #fbbf24 0%, #d97706 48%, transparent 72%)" }}
          />
          <div
            className="absolute left-[20%] bottom-[-60px] h-[440px] w-[560px] rounded-full opacity-45 blur-3xl dark:opacity-30"
            style={{ background: "radial-gradient(circle, #38bdf8 0%, #0284c7 45%, transparent 72%)" }}
          />
        </div>

        <main id="simulator" className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
                Live Mandi Decision Simulator
              </h2>
              <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
                Compare net realization across Madhya Pradesh mandis after Q10 spoilage and freight.
              </p>
            </div>
            {loading && (
              <span className="font-mono-tabular text-xs font-medium text-[var(--primary)]">
                Recalculating...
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
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <WinnerCard
                      winner={data.winner}
                      earningsCurve={data.results.slice().reverse().map((m) => m.netEarnings)}
                      mandiLabels={data.results
                        .slice()
                        .reverse()
                        .map((m) => m.mandiName.split(" ")[0])}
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
                    />
                  </div>
                </div>

                {/* Clean Segmented Glass View Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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
                      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition sm:flex-none sm:gap-2 sm:px-4 ${
                        activeTab === "rankings"
                          ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                      <span>Mandi Rankings ({data.results.length})</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "map"}
                      onClick={() => setActiveTab("map")}
                      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition sm:flex-none sm:gap-2 sm:px-4 ${
                        activeTab === "map"
                          ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>Route Map</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "pooling"}
                      onClick={() => setActiveTab("pooling")}
                      className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition sm:w-auto sm:gap-2 sm:px-4 ${
                        activeTab === "pooling"
                          ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <Users className="h-3.5 w-3.5 shrink-0" />
                      <span>Transport Pool (Saves ₹{data.pooling.userSavings.toLocaleString("en-IN")})</span>
                    </button>
                  </div>
                </div>

                {/* Tab Content */}
                {activeTab === "rankings" && (
                  <div className="grid items-start gap-6 lg:grid-cols-12">
                    {/* Left: Clean Ranked Mandi List */}
                    <div className="space-y-3 lg:col-span-5">
                      {data.results.map((mandi) => {
                        const isSelected = selectedMandi?.mandiId === mandi.mandiId;
                        const isWinner = mandi.mandiName === data.winner.mandiName;
                        return (
                          <button
                            key={mandi.mandiId}
                            type="button"
                            onClick={() => setSelectedMandiId(mandi.mandiId)}
                            className={`glass-surface flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                              isSelected
                                ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/35"
                                : "hover:border-[var(--muted-foreground)]/40"
                            }`}
                          >
                            <div className="min-w-0">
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

                            <div className="shrink-0 text-right">
                              <p className="font-mono-tabular text-lg font-bold text-[var(--primary)]">
                                ₹{mandi.netEarnings.toLocaleString("en-IN")}
                              </p>
                              <p className="font-mono-tabular text-[11px] text-amber-600 dark:text-amber-400">
                                -{(mandi.totalLossFraction * 100).toFixed(1)}% loss
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right: Selected Mandi Deep-Dive */}
                    <div className="lg:col-span-7">
                      {selectedMandi && (
                        <MandiCard
                          mandi={selectedMandi}
                          isWinner={selectedMandi.mandiName === data.winner.mandiName}
                        />
                      )}
                    </div>
                  </div>
                )}

                {activeTab === "map" && (
                  <div className="space-y-5">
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
                      origin={request.location}
                      mandis={data.results}
                      winnerMandiName={data.winner.mandiName}
                    />
                  </div>
                )}

                {activeTab === "pooling" && <PoolingPanel pooling={data.pooling} />}
              </>
            )}
          </div>
        </main>
      </div>

      <RallyWordmarkFooter
        word="agritwin"
        crop={request.crop}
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
