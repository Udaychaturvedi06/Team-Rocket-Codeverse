"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
  CartesianGrid,
} from "recharts";
import { calculateSpoilage } from "@/lib/spoilage";
import { CROP_LABELS, UI_TEXT, type Lang } from "@/lib/i18n";
import { TrendingDown } from "lucide-react";

interface SpoilageCurveChartProps {
  crop: string;
  baseTempC: number;
  winnerMandiName: string;
  winnerTravelHours: number;
  lang?: Lang;
}

const HOUR_STEPS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8];

export function SpoilageCurveChart({
  crop,
  baseTempC,
  winnerMandiName,
  winnerTravelHours,
  lang = "en",
}: SpoilageCurveChartProps) {
  const t = UI_TEXT[lang];
  const cropLabel = CROP_LABELS[crop]?.[lang] ?? crop;
  const heatwaveTempC = Number((baseTempC + 5).toFixed(1));
  const clampedWinnerHours = Math.min(8, Math.max(0, winnerTravelHours));

  const chartData = HOUR_STEPS.map((hours) => {
    const normal = calculateSpoilage(crop, hours, baseTempC);
    const hot = calculateSpoilage(crop, hours, heatwaveTempC);
    return {
      hours,
      normalPct: Number((normal.totalLossFraction * 100).toFixed(1)),
      heatwavePct: Number((hot.totalLossFraction * 100).toFixed(1)),
    };
  });

  return (
    <div className="glass-surface rounded-2xl border p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold sm:text-base">
            <TrendingDown className="h-4 w-4 text-amber-500" />
            {t.spoilageCurveTitle} ({cropLabel})
          </h3>
          <p className="text-xs text-[var(--muted-foreground)]">
            {t.spoilageCurveSub}{" "}
            <span className="font-semibold text-[var(--foreground)]">
              #1 {winnerMandiName} ({winnerTravelHours.toFixed(2)}h)
            </span>
          </p>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 16, left: -8, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} />
            <XAxis
              dataKey="hours"
              type="number"
              domain={[0, 8]}
              tickCount={9}
              tick={{ fontSize: 11, fill: "currentColor" }}
              tickFormatter={(h: number) => `${h}h`}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, "auto"]}
              tick={{ fontSize: 11, fill: "currentColor" }}
              tickFormatter={(v: number) => `${v}%`}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--popover)] px-3 py-2 text-xs shadow-md">
                    <p className="mb-1 font-bold">{label}h {t.spoilageTransit}</p>
                    {payload.map((entry) => (
                      <p key={String(entry.dataKey)} className="font-medium">
                        <span style={{ color: entry.color }}>{entry.name}: </span>
                        <strong>{entry.value}%</strong>
                      </p>
                    ))}
                  </div>
                );
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
            <ReferenceLine
              x={clampedWinnerHours}
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="4 4"
              label={{
                value: `#1 (${winnerTravelHours.toFixed(1)}h)`,
                position: "top",
                fill: "#10b981",
                fontSize: 11,
                fontWeight: 700,
              }}
            />
            <Line
              type="monotone"
              dataKey="normalPct"
              name={`${t.spoilageNormal} (${baseTempC}°C)`}
              stroke="#10b981"
              strokeWidth={2.5}
              dot={{ r: 2.5 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="heatwavePct"
              name={`${t.spoilageHeatwave} (${heatwaveTempC}°C)`}
              stroke="#f59e0b"
              strokeWidth={2.5}
              strokeDasharray="6 4"
              dot={{ r: 2.5 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
