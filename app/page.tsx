"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import type { CompareRequest, CompareResponse } from "@/lib/types";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { FarmerForm } from "@/components/FarmerForm";
import { MandiCard } from "@/components/MandiCard";
import { WinnerCard } from "@/components/WinnerCard";
import { WhatIfSlider } from "@/components/WhatIfSlider";
import { PoolingPanel } from "@/components/PoolingPanel";
import { AssumptionsModal } from "@/components/AssumptionsModal";
import { Footer } from "@/components/Footer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Leaf } from "lucide-react";

const MandiMap = dynamic(
  () => import("@/components/MandiMap").then((mod) => mod.MandiMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--muted-foreground)]">
        Loading map...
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

  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    void runCompare(next);
  };

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)]">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">AgriTwin</h1>
            <p className="text-xs text-[var(--muted-foreground)]">
              Spoilage-Aware Mandi Intelligence · Madhya Pradesh
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {data && <AssumptionsModal assumptions={data.assumptions} />}
          <ThemeToggle />
        </div>
      </header>

      <div className="space-y-5">
        <FarmerForm
          value={request}
          onChange={setRequest}
          onSubmit={() => void runCompare(request)}
          loading={loading}
        />

        {error && (
          <div className="rounded-xl border border-red-400 bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {data && (
          <>
            <WinnerCard winner={data.winner} />

            <WhatIfSlider
              tempOffsetC={request.tempOffsetC ?? 0}
              onChange={handleTempOffsetChange}
            />

            <div className="grid gap-4 md:grid-cols-2">
              {data.results.map((mandi) => (
                <MandiCard
                  key={mandi.mandiId}
                  mandi={mandi}
                  isWinner={mandi.mandiName === data.winner.mandiName}
                />
              ))}
            </div>

            <MandiMap
              origin={request.location}
              mandis={data.results}
              winnerMandiName={data.winner.mandiName}
            />

            <PoolingPanel pooling={data.pooling} />
          </>
        )}
      </div>

      <Footer meta={data?.meta} />
    </main>
  );
}
