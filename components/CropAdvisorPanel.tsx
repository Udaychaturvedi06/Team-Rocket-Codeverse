"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type {
  CropRecommendRequest,
  CropRecommendResponse,
  IrrigationInput,
  Season,
} from "@/lib/cropRanking";
import type { Lang } from "@/lib/i18n";
import {
  Sprout,
  Droplets,
  Ruler,
  Truck,
  Thermometer,
  Award,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  Layers,
  Loader2,
} from "lucide-react";

interface CropAdvisorPanelProps {
  lang?: Lang;
}

const ACRES_PER_HA = 2.47105;
const LAND_PRESETS = [1, 2, 5, 10];
const CROP_ID_TO_COMPARE_NAME: Record<string, string> = {
  tomato: "Tomato",
  onion: "Onion",
  potato: "Potato",
  wheat: "Wheat",
  soybean: "Soybean",
  chana: "Chana",
  mustard: "Mustard",
  maize: "Maize",
};

export function CropAdvisorPanel({ lang = "en" }: CropAdvisorPanelProps) {
  const [acres, setAcres] = useState<number>(2);
  const [submittedAcres, setSubmittedAcres] = useState<number>(2);
  const [request, setRequest] = useState<CropRecommendRequest>({
    season: "Rabi",
    landAreaHa: Number((2 / ACRES_PER_HA).toFixed(4)),
    irrigation: "Irrigated",
    avgDistanceKm: 40,
    avgTempC: 28,
    exploreAll: false,
  });

  const [data, setData] = useState<CropRecommendResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runRecommend = useCallback(
    async (payload: CropRecommendRequest, acresVal: number) => {
      setLoading(true);
      setError(null);
      const apiPayload: CropRecommendRequest = {
        ...payload,
        landAreaHa: Number((Math.max(0.1, acresVal) / ACRES_PER_HA).toFixed(4)),
      };
      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(apiPayload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.error || `Recommend failed (${res.status})`);
        }
        setSubmittedAcres(acresVal);
        setData(json as CropRecommendResponse);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load crop recommendations"
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void runRecommend(request, acres);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isHi = lang === "hi";

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runRecommend(request, acres);
        }}
        className="glass-surface rounded-2xl border p-4 sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold tracking-tight">
            <Sprout className="h-5 w-5 text-[var(--primary)]" />
            {isHi ? "बुवाई से पहले फसल सलाहकार" : "Pre-Harvest Farm Profile"}
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[var(--muted-foreground)]">
              {isHi ? "ज़मीन:" : "Quick area:"}
            </span>
            {LAND_PRESETS.map((ac) => (
              <button
                key={ac}
                type="button"
                onClick={() => setAcres(ac)}
                className={`rounded-md px-2 py-0.5 text-xs font-semibold transition ${
                  acres === ac
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:opacity-80"
                }`}
              >
                {ac} {ac === 1 ? "acre" : "acres"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1">
              <Sprout className="h-3.5 w-3.5" /> {isHi ? "मौसम (सीज़न)" : "Season"}
            </span>
            <select
              value={request.season}
              onChange={(e) =>
                setRequest({ ...request, season: e.target.value as Season })
              }
              className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)]"
            >
              <option value="Rabi">Rabi (रबी)</option>
              <option value="Kharif">Kharif (खरीफ)</option>
              <option value="Zaid">Zaid (जायद)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1">
              <Ruler className="h-3.5 w-3.5" />{" "}
              {isHi ? "ज़मीन का क्षेत्रफल (एकड़)" : "Land Area (Acres)"}
            </span>
            <input
              type="number"
              min={0.1}
              max={240}
              step="any"
              value={acres}
              onChange={(e) => setAcres(Math.max(0.1, Number(e.target.value) || 0.1))}
              className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5" /> {isHi ? "सिंचाई" : "Irrigation"}
            </span>
            <select
              value={request.irrigation}
              onChange={(e) =>
                setRequest({
                  ...request,
                  irrigation: e.target.value as IrrigationInput,
                })
              }
              className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)]"
            >
              <option value="Irrigated">Irrigated (सिंचित)</option>
              <option value="Rainfed">Rainfed (वर्षा आधारित)</option>
              <option value="Both">Any / Both (दोनों)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1">
              <Truck className="h-3.5 w-3.5" /> {isHi ? "मंडी दूरी (किमी)" : "Mandi Distance (km)"}
            </span>
            <input
              type="number"
              min={0}
              max={500}
              step="any"
              value={request.avgDistanceKm}
              onChange={(e) =>
                setRequest({
                  ...request,
                  avgDistanceKm: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1">
              <Thermometer className="h-3.5 w-3.5" /> {isHi ? "औसत तापमान (°C)" : "Avg Temp (°C)"}
            </span>
            <input
              type="number"
              min={5}
              max={50}
              step="any"
              value={request.avgTempC}
              onChange={(e) =>
                setRequest({
                  ...request,
                  avgTempC: Number(e.target.value) || 28,
                })
              }
              className="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-medium text-[var(--foreground)]"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--foreground)]">
            <input
              type="checkbox"
              checked={request.exploreAll}
              onChange={(e) => {
                const next = { ...request, exploreAll: e.target.checked };
                setRequest(next);
                void runRecommend(next, acres);
              }}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            <Layers className="h-3.5 w-3.5 text-[var(--primary)]" />
            {isHi
              ? "सभी 8 फसलें देखें (सीज़न फ़िल्टर हटाएँ)"
              : "Explore all 8 crops (ignore season/irrigation filter)"}
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] shadow-xs transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {isHi ? "गणना हो रही है..." : "Ranking Crops..."}
              </>
            ) : (
              <>
                {isHi ? "सर्वश्रेष्ठ फसलें देखें" : "Rank Best Crops"}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-400 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Ranked Crop Results */}
      {data && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
            <span>
              {isHi
                ? `${data.meta.totalCandidates} उपयुक्त फसलें रैंक की गईं (${submittedAcres} एकड़ के लिए)`
                : `Ranked ${data.meta.totalCandidates} matching crops for ${submittedAcres} ${submittedAcres === 1 ? "acre" : "acres"} · Sorted by AVG Net Profit/ha`}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {data.recommendations.map((rec) => {
              const isTop = rec.rank === 1;
              const { low, avg, high } = rec.scenarios;

              return (
                <motion.div
                  key={rec.crop.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className={`glass-surface rounded-2xl border p-4 transition-colors sm:p-5 ${
                    isTop
                      ? "border-[var(--primary)]/80 ring-2 ring-[var(--primary)]/35"
                      : "border-[var(--border)]/80 hover:border-[var(--muted-foreground)]/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            isTop
                              ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                              : "bg-[var(--secondary)] text-[var(--secondary-foreground)]"
                          }`}
                        >
                          {isTop && <Award className="h-3 w-3" />}
                          #{rec.rank}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--muted)] px-2 py-0.5 text-[11px] font-medium">
                          {rec.crop.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            rec.crop.priceRisk === "Volatile"
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                              : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {rec.crop.priceRisk === "Volatile" ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <ShieldCheck className="h-3 w-3" />
                          )}
                          {rec.crop.priceRisk} · Tier {rec.crop.confidenceTier}
                        </span>
                      </div>

                      <h3 className="mt-2 text-lg font-extrabold tracking-tight">
                        {isHi ? `${rec.crop.nameHi} (${rec.crop.name})` : rec.crop.name}
                      </h3>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {rec.crop.yieldKgPerHa.toLocaleString("en-IN")} kg/ha ·{" "}
                        {rec.spoilageLossPct}% spoilage ·{" "}
                        {rec.vehicleLabels.join(" + ")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] font-medium text-[var(--muted-foreground)]">
                        {isHi
                          ? `अनुमानित कुल लाभ (${submittedAcres} एकड़)`
                          : `Est. Farm Profit (${submittedAcres} ${submittedAcres === 1 ? "acre" : "acres"})`}
                      </p>
                      <p
                        className={`font-mono-tabular text-xl font-extrabold sm:text-2xl ${
                          avg.farmProfit >= 0
                            ? "text-[var(--primary)]"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        ₹{avg.farmProfit.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  {/* LOW / AVG / HIGH Scenario Grid */}
                  <div className="glass-inset mt-4 grid grid-cols-3 gap-2 rounded-xl p-2.5 text-[11px] sm:p-3 sm:text-xs">
                    <div>
                      <p className="text-[11px] text-[var(--muted-foreground)]">
                        LOW (₹{low.pricePerKg}/kg)
                      </p>
                      <p className="mt-0.5 font-mono-tabular font-bold">
                        ₹{low.netPerHa.toLocaleString("en-IN")}/ha
                      </p>
                    </div>
                    <div className="border-x border-[var(--border)] px-2">
                      <p className="text-[11px] font-semibold text-[var(--primary)]">
                        AVG (₹{avg.pricePerKg}/kg)
                      </p>
                      <p className="mt-0.5 font-mono-tabular font-bold text-[var(--primary)]">
                        ₹{avg.netPerHa.toLocaleString("en-IN")}/ha
                      </p>
                    </div>
                    <div className="pl-1">
                      <p className="text-[11px] text-[var(--muted-foreground)]">
                        HIGH (₹{high.pricePerKg}/kg)
                      </p>
                      <p className="mt-0.5 font-mono-tabular font-bold">
                        ₹{high.netPerHa.toLocaleString("en-IN")}/ha
                      </p>
                    </div>
                  </div>

                  {/* Cost & Spoilage Breakdown */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)]">
                    <span>
                      Cultivation: ₹{rec.crop.costOfCultivationPerHa.toLocaleString("en-IN")}/ha ·
                      Transport: ₹{rec.transportCostPerHa.toLocaleString("en-IN")}/ha
                    </span>
                    {CROP_ID_TO_COMPARE_NAME[rec.crop.id] && (
                      <Link
                        href={`/?crop=${encodeURIComponent(
                          CROP_ID_TO_COMPARE_NAME[rec.crop.id]
                        )}#simulator`}
                        className="inline-flex items-center gap-1 font-bold text-[var(--primary)] hover:underline"
                      >
                        {isHi ? "मंडी तुलना देखें" : "Compare Live Mandis"}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Disclaimer & Sources */}
          <div className="glass-surface rounded-xl border p-3.5 text-xs text-[var(--muted-foreground)]">
            <p className="font-semibold text-[var(--foreground)]">
              Sources &amp; Disclaimer
            </p>
            <p className="mt-1">{data.meta.disclaimer}</p>
          </div>
        </div>
      )}
    </div>
  );
}
