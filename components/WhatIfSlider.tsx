"use client";

import { Flame, RotateCcw } from "lucide-react";

interface WhatIfSliderProps {
  tempOffsetC: number;
  onChange: (offsetC: number) => void;
}

export function WhatIfSlider({ tempOffsetC, onChange }: WhatIfSliderProps) {
  const isHeatwave = tempOffsetC >= 5;

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm transition sm:p-5 ${
        isHeatwave
          ? "border-amber-500/60 bg-amber-500/10"
          : "border-[var(--border)] bg-[var(--card)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
              isHeatwave
                ? "bg-amber-500 text-white"
                : "bg-[var(--muted)] text-[var(--muted-foreground)]"
            }`}
          >
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold sm:text-base">
              What if it&apos;s 5°C hotter? (Live Spoilage Re-Ranking)
            </h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Ambient transit offset:{" "}
              <span className="font-bold text-[var(--foreground)]">
                {tempOffsetC >= 0 ? `+${tempOffsetC}°C` : `${tempOffsetC}°C`}
              </span>
              {isHeatwave && " · Heatwave stress active (faster Q10 spoilage)"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange(isHeatwave ? 0 : 5)}
          className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold shadow-xs transition sm:text-sm ${
            isHeatwave
              ? "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:opacity-85"
              : "bg-amber-500 text-white hover:bg-amber-600"
          }`}
        >
          {isHeatwave ? (
            <>
              <RotateCcw className="h-4 w-4" />
              Reset to Normal (0°C)
            </>
          ) : (
            <>
              <Flame className="h-4 w-4" />
              +5°C Heatwave Toggle
            </>
          )}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <span className="text-xs font-medium text-[var(--muted-foreground)]">-5°C</span>
        <input
          type="range"
          min={-5}
          max={10}
          step={1}
          aria-label="Temperature offset in Celsius"
          value={tempOffsetC}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-amber-500"
        />
        <span className="text-xs font-medium text-[var(--muted-foreground)]">+10°C</span>
      </div>
    </div>
  );
}
