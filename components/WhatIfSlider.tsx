"use client";

import { Flame, RotateCcw, Snowflake } from "lucide-react";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import { HumidityWidget } from "@/components/ui/glow-widgets";

interface WhatIfSliderProps {
  tempOffsetC: number;
  baseTempC?: number;
  onChange: (offsetC: number) => void;
  lang?: Lang;
}

const MIN_TEMP_OFFSET = -10;
const MAX_TEMP_OFFSET = 15;

export function WhatIfSlider({
  tempOffsetC,
  baseTempC = 26.3,
  onChange,
  lang = "en",
}: WhatIfSliderProps) {
  const t = UI_TEXT[lang];
  const isHeatwave = tempOffsetC > 0;
  const isCooler = tempOffsetC < 0;
  const atMin = tempOffsetC <= MIN_TEMP_OFFSET;
  const atMax = tempOffsetC >= MAX_TEMP_OFFSET;
  const effectiveTempC = Number((baseTempC + tempOffsetC).toFixed(1));

  const adjustTemp = (delta: number) => {
    const next = Math.min(
      MAX_TEMP_OFFSET,
      Math.max(MIN_TEMP_OFFSET, tempOffsetC + delta)
    );
    onChange(next);
  };

  return (
    <div
      className={`glass-surface flex h-full flex-col justify-between gap-4 rounded-2xl border p-5 transition sm:flex-row sm:items-center ${
        tempOffsetC >= 5
          ? "border-amber-500/60 !bg-amber-500/12"
          : isCooler
            ? "border-sky-500/50 !bg-sky-500/10"
            : "border-[var(--border)]/80"
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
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
              <h3 className="text-sm font-bold sm:text-base">{t.heatTitle}</h3>
              <p className="text-xs text-[var(--muted-foreground)]">
                {t.heatOffset}{" "}
                <span className="font-mono-tabular font-bold text-[var(--foreground)]">
                  {tempOffsetC >= 0 ? `+${tempOffsetC}°C` : `${tempOffsetC}°C`}
                </span>
                {tempOffsetC >= 5 && ` · ${t.heatStressActive}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={atMin}
              onClick={() => adjustTemp(-5)}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-sky-500/15 px-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-40 dark:text-sky-300"
            >
              -5°C
            </button>
            <button
              type="button"
              disabled={tempOffsetC === 0}
              onClick={() => onChange(0)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[var(--secondary)] px-2.5 text-xs font-bold text-[var(--secondary-foreground)] transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" />
              {t.reset}
            </button>
            <button
              type="button"
              disabled={atMax}
              onClick={() => adjustTemp(5)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-amber-500 px-2.5 text-xs font-bold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Flame className="h-3 w-3" />
              +5°C
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono-tabular text-xs font-medium text-[var(--muted-foreground)]">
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
            +{MAX_TEMP_OFFSET}°C
          </span>
        </div>
      </div>

      {/* Compact Transit Heat Widget inside Heatwave Stress Test */}
      <div
        className="gw-root w-[132px] shrink-0 self-center sm:self-auto"
        data-active="true"
        style={{ containerType: "inline-size" }}
      >
        <HumidityWidget
          seen
          active
          index={1}
          label={t.transitHeatWidget}
          position={Math.min(0.92, Math.max(0.12, (effectiveTempC - 16) / 22))}
        />
      </div>
    </div>
  );
}
