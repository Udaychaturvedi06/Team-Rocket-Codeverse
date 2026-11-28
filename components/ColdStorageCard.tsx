"use client";

import type { ColdStorageUnit } from "@/lib/coldStorage";
import type { Lang } from "@/lib/i18n";
import { BadgeCheck, ExternalLink, MapPin, Snowflake } from "lucide-react";

interface ColdStorageCardProps {
  units: ColdStorageUnit[];
  city: string;
  state: string;
  lang?: Lang;
}

export function ColdStorageCard({
  units,
  city,
  state,
  lang = "en",
}: ColdStorageCardProps) {
  if (units.length === 0) return null;
  const isHi = lang === "hi";

  return (
    <section
      aria-label={isHi ? "नज़दीकी प्रमाणित कोल्ड स्टोरेज" : "Nearby Verified Cold Storages"}
      className="glass-surface rounded-2xl border border-sky-500/30 p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
            <Snowflake className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-[var(--foreground)] sm:text-lg">
              {isHi
                ? "मजबूरी में सस्ते बेचने के बजाय रोकें? — नज़दीकी NHB कोल्ड स्टोरेज"
                : "Hold Instead of Distress Selling? — Nearby NHB Cold Storages"}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
              {isHi
                ? `${city}, ${state} के लिए ${units.length} प्रमाणित कोल्ड स्टोरेज विकल्प`
                : `Showing ${units.length} verified storage options near ${city}, ${state}`}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
          <BadgeCheck className="h-3.5 w-3.5" />
          {isHi ? "NHB प्रमाणित" : "NHB Verified"}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {units.map((unit) => {
          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${unit.name}, ${unit.district}, ${unit.state}`
          )}`;
          return (
            <div
              key={`${unit.name}-${unit.district}`}
              className="glass-inset flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)]/70 p-3.5 transition hover:border-sky-500/50"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold leading-snug text-[var(--foreground)]">
                    {unit.name}
                  </p>
                </div>
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                  <span>
                    {unit.district}, {unit.state}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <BadgeCheck className="h-3 w-3" />
                  NHB Verified
                </span>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--background)]/80 px-2.5 py-1 text-xs font-bold text-sky-700 shadow-xs transition hover:bg-sky-500 hover:text-white dark:text-sky-300"
                >
                  <span>{isHi ? "मैप्स" : "Maps"}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] text-[var(--muted-foreground)]">
        {isHi
          ? "स्रोत: राष्ट्रीय बागवानी बोर्ड (NHB) और राज्य बागवानी सूची (सहायता प्राप्त इकाइयाँ)।"
          : "Source: National Horticulture Board (NHB) & State Horticulture lists (assisted units)."}
      </p>
    </section>
  );
}
