"use client";

import { Flame, RotateCcw } from "lucide-react";
import { HumidityWidget } from "@/components/ui/glow-widgets";

interface WhatIfSliderProps {
  tempOffsetC: number;
  baseTempC?: number;
  onChange: (offsetC: number) => void;
}

export function WhatIfSlider({
  tempOffsetC,
  baseTempC = 26.3,
  onChange,
}: WhatIfSliderProps) {
  const isHeatwave = tempOffsetC >= 5;
  const effectiveTempC = Number((baseTempC + tempOffsetC).toFixed(1));

  return (
    <div
      className={`glass-surface flex h-full flex-col justify-between gap-4 rounded-2xl border p-5 transition sm:flex-row sm:items-center ${
        isHeatwave
          ? "border-amber-500/60 !bg-amber-500/12"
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
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
              isHeatwave
                ? "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:opacity-85"
                : "bg-amber-500 text-white hover:bg-amber-600"
            }`}
          >
            {isHeatwave ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </>
            ) : (
              <>
                <Flame className="h-3.5 w-3.5" />
                +5°C
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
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
          label="Transit Heat"
          position={Math.min(0.92, Math.max(0.12, (effectiveTempC - 16) / 22))}
        />
      </div>
    </div>
  );
}
