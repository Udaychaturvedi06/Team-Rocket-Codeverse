"use client";

import { Flame } from "lucide-react";

interface WhatIfSliderProps {
  tempOffsetC: number;
  onChange: (offsetC: number) => void;
}

export function WhatIfSlider({ tempOffsetC, onChange }: WhatIfSliderProps) {
  const isHeatwave = tempOffsetC >= 5;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Flame
            className={`h-4 w-4 ${
              tempOffsetC > 0 ? "text-amber-500" : "text-[var(--muted-foreground)]"
            }`}
          />
          <div>
            <h3 className="text-sm font-semibold">
              Heat Sensitivity Simulator (&ldquo;What if it&apos;s 5°C hotter?&rdquo;)
            </h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Adjust ambient transit temperature offset: {tempOffsetC >= 0 ? `+${tempOffsetC}` : tempOffsetC}°C
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange(isHeatwave ? 0 : 5)}
          className={`h-8 rounded-lg px-3 text-xs font-semibold transition ${
            isHeatwave
              ? "bg-amber-500 text-white"
              : "border border-[var(--border)] bg-[var(--secondary)] text-[var(--secondary-foreground)]"
          }`}
        >
          {isHeatwave ? "Reset (+0°C)" : "Simulate +5°C Heatwave"}
        </button>
      </div>

      <input
        type="range"
        min={-5}
        max={10}
        step={1}
        value={tempOffsetC}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-[var(--primary)]"
      />
    </div>
  );
}
