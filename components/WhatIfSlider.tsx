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
      className={`flex h-full flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
        isHeatwave
          ? "border-amber-500/60 bg-amber-500/10"
          : "border-[var(--border)] bg-[var(--card)]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isHeatwave
                ? "bg-amber-500 text-white"
                : "bg-[var(--muted)] text-[var(--muted-foreground)]"
            }`}
          >
            <Flame className="h-5 w-5" />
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
        </span>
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
        <span className="font-mono-tabular text-xs font-medium text-[var(--muted-foreground)]">
          +10°C
        </span>
      </div>
    </div>
  );
}
