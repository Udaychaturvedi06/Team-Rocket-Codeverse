"use client";

import type { MandiResult } from "@/lib/types";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  TrendingUp,
  Truck,
  AlertTriangle,
  Award,
  Thermometer,
} from "lucide-react";

interface MandiCardProps {
  mandi: MandiResult;
  isWinner?: boolean;
}

interface WaterfallDatum {
  name: string;
  base: number;
  value: number;
  displayAmount: number;
  fill: string;
}

function buildWaterfallData(mandi: MandiResult): WaterfallDatum[] {
  const gross = mandi.grossValue;
  const afterSpoilage = Math.max(0, gross - mandi.lossValue);
  const net = Math.max(0, mandi.netEarnings);

  return [
    {
      name: "Gross",
      base: 0,
      value: gross,
      displayAmount: gross,
      fill: "#16a34a",
    },
    {
      name: "Spoilage",
      base: afterSpoilage,
      value: mandi.lossValue,
      displayAmount: -mandi.lossValue,
      fill: "#f59e0b",
    },
    {
      name: "Transport",
      base: net,
      value: mandi.transportCost,
      displayAmount: -mandi.transportCost,
      fill: "#ef4444",
    },
    {
      name: "Net",
      base: 0,
      value: net,
      displayAmount: net,
      fill: "#22c55e",
    },
  ];
}

export function MandiCard({ mandi, isWinner }: MandiCardProps) {
  const chartData = buildWaterfallData(mandi);

  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm transition ${
        isWinner
          ? "border-[var(--primary)] bg-[var(--card)] ring-1 ring-[var(--primary)]/40"
          : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted-foreground)]/40"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-tabular text-xs font-bold ${
              isWinner
                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                : "bg-[var(--secondary)] text-[var(--secondary-foreground)]"
            }`}
          >
            {isWinner && <Award className="h-3 w-3" />}
            Rank #{mandi.rank}
          </span>

          <h3 className="mt-2 text-lg font-bold tracking-tight">{mandi.mandiName}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono-tabular text-xs text-[var(--muted-foreground)]">
            <span>{mandi.distanceKm.toFixed(1)} km</span>
            <span>·</span>
            <span>{mandi.travelHours.toFixed(2)}h transit</span>
            <span>·</span>
            <span className="inline-flex items-center gap-0.5 font-medium text-[var(--foreground)]">
              <Thermometer className="h-3 w-3 text-amber-500" />
              {mandi.tempC}°C
            </span>
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Net Earnings</p>
          <p className="font-mono-tabular text-2xl font-bold tracking-tight text-[var(--primary)]">
            ₹{mandi.netEarnings.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[var(--muted)] p-3 text-xs">
        <div>
          <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> Listed
          </span>
          <p className="mt-0.5 font-mono-tabular font-bold text-[var(--foreground)]">
            ₹{mandi.modalPricePerQuintal.toLocaleString("en-IN")}/qtl
          </p>
        </div>
        <div>
          <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Spoilage
          </span>
          <p className="mt-0.5 font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
            -₹{mandi.lossValue.toLocaleString("en-IN")} ({(mandi.totalLossFraction * 100).toFixed(1)}%)
          </p>
        </div>
        <div>
          <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
            <Truck className="h-3.5 w-3.5 text-rose-500" /> Transport
          </span>
          <p className="mt-0.5 font-mono-tabular font-bold text-rose-600 dark:text-rose-400">
            -₹{mandi.transportCost.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Recharts Waterfall Breakdown */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
          <span>Earnings Waterfall (₹)</span>
          <span className="font-mono-tabular">{mandi.vehicleClass}</span>
      <div className="mt-3">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-[11px] text-[var(--muted-foreground)]">
          <span>Earnings Waterfall (₹)</span>
          <span className="font-medium text-[var(--foreground)]">
            {mandi.vehicleList?.length ? mandi.vehicleList.join(" + ") : mandi.vehicleClass}
          </span>
        </div>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border)"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                cursor={{ fill: "rgba(128,128,128,0.08)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload as WaterfallDatum;
                  const sign = item.displayAmount < 0 ? "-" : "";
                  return (
                    <div className="rounded-lg border border-[var(--border)] bg-[var(--popover)] px-2.5 py-1.5 text-xs shadow-md">
                      <p className="font-semibold">{item.name}</p>
                      <p className="font-mono-tabular font-bold">
                        {sign}₹{Math.abs(item.displayAmount).toLocaleString("en-IN")}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="base"
                stackId="wf"
                fill="transparent"
                fillOpacity={0}
                stroke="none"
                isAnimationActive={false}
              />
              <Bar dataKey="value" stackId="wf" radius={[4, 4, 4, 4]}>
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
