"use client";

import { Flame, Snowflake, RotateCcw } from "lucide-react";
import { UI_TEXT, type Lang } from "@/lib/i18n";

interface WhatIfSliderProps {
  tempOffsetC: number;
  onChange: (offsetC: number) => void;
  lang?: Lang;
}

const MIN_TEMP_OFFSET = -10;
const MAX_TEMP_OFFSET = 15;

export function WhatIfSlider({
  tempOffsetC,
  onChange,
  lang = "en",
}: WhatIfSliderProps) {
  const t = UI_TEXT[lang];
  const isHeatwave = tempOffsetC > 0;
  const isCooler = tempOffsetC < 0;
  const atMin = tempOffsetC <= MIN_TEMP_OFFSET;
  const atMax = tempOffsetC >= MAX_TEMP_OFFSET;

  const adjustTemp = (delta: number) => {
    const next = Math.min(
      MAX_TEMP_OFFSET,
      Math.max(MIN_TEMP_OFFSET, tempOffsetC + delta)
    );
    onChange(next);
  };

  return (
    <div
      className={`flex h-full flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
        isHeatwave
      className={`rounded-2xl border p-4 shadow-sm transition sm:p-5 ${
        tempOffsetC >= 5
          ? "border-amber-500/60 bg-amber-500/10"
          : isCooler
            ? "border-sky-500/50 bg-sky-500/10"
            : "border-[var(--border)] bg-[var(--card)]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isHeatwave
                ? "bg-amber-500 text-white"
                : isCooler
                  ? "bg-sky-500 text-white"
                  : "bg-[var(--muted)] text-[var(--muted-foreground)]"
            }`}
          >
            {isCooler ? (
              <Snowflake className="h-5 w-5" />
            ) : (
              <Flame className="h-5 w-5" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold sm:text-base">
              Heatwave Stress Test
            </h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Offset:{" "}
              <span className="font-mono-tabular font-bold text-[var(--foreground)]">
                {tempOffsetC >= 0 ? `+${tempOffsetC}°C` : `${tempOffsetC}°C`}
              </span>
              {isHeatwave && " · Q10 stress active"}
            <h3 className="text-sm font-bold sm:text-base">{t.heatTitle}</h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Ambient transit offset:{" "}
              <span className="font-bold text-[var(--foreground)]">
                {tempOffsetC > 0 ? `+${tempOffsetC}°C` : `${tempOffsetC}°C`}
              </span>
              {tempOffsetC >= 5 && " · Heatwave stress active (faster Q10 spoilage)"}
              {isCooler && " · Cooler transit (slower spoilage)"}
              {(atMin || atMax) &&
                ` · Limit reached (${MIN_TEMP_OFFSET}°C to +${MAX_TEMP_OFFSET}°C)`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange(isHeatwave ? 0 : 5)}
          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
            isHeatwave
              ? "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:opacity-85"
              : "bg-amber-500 text-white hover:bg-amber-600"
          }`}
        >
          {isHeatwave ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset (0°C)
            </>
          ) : (
            <>
              <Flame className="h-3.5 w-3.5" />
              +5°C Heatwave
            </>
          )}
        </button>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="font-mono-tabular text-xs font-medium text-[var(--muted-foreground)]">
          -5°C
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={atMin}
            onClick={() => adjustTemp(-5)}
            className="inline-flex h-10 items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-40 dark:text-sky-300 sm:text-sm"
          >
            <Snowflake className="h-4 w-4" />
            -5°C
          </button>

          <button
            type="button"
            disabled={tempOffsetC === 0}
            onClick={() => onChange(0)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--secondary)] px-3.5 text-xs font-bold text-[var(--secondary-foreground)] transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.reset}
          </button>

          <button
            type="button"
            disabled={atMax}
            onClick={() => adjustTemp(5)}
            className="inline-flex h-10 items-center gap-1 rounded-xl bg-amber-500 px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            <Flame className="h-4 w-4" />
            {t.heatToggle}
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <span className="text-xs font-medium text-[var(--muted-foreground)]">
          {MIN_TEMP_OFFSET}°C
        </span>
        <input
          type="range"
          min={MIN_TEMP_OFFSET}
          max={MAX_TEMP_OFFSET}
          step={1}
          aria-label="Temperature offset in Celsius"
          value={tempOffsetC}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-amber-500"
        />
        <span className="font-mono-tabular text-xs font-medium text-[var(--muted-foreground)]">
          +10°C
        <span className="text-xs font-medium text-[var(--muted-foreground)]">
          +{MAX_TEMP_OFFSET}°C
        </span>
      </div>
    </div>
  );
}
