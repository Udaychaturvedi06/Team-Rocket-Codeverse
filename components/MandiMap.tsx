"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import type { LatLng, MandiResult } from "@/lib/types";
import { MapPin } from "lucide-react";

interface MandiMapProps {
  origin: LatLng;
  mandis: MandiResult[];
  winnerMandiName?: string;
}

function createPinIcon(label: string, variant: "origin" | "winner" | "other") {
  const bg =
    variant === "origin"
      ? "#2563eb"
      : variant === "winner"
        ? "#16a34a"
        : "#475569";

  return L.divIcon({
    className: "agritwin-map-pin",
    html: `<div style="display:flex;align-items:center;justify-content:center;padding:2px 8px;border-radius:9999px;background:${bg};color:#fff;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);white-space:nowrap;">${label}</div>`,
    iconSize: [0, 0],
    iconAnchor: variant === "origin" ? [22, 26] : [16, 4],
  });
}

function FitBounds({ origin, mandis }: { origin: LatLng; mandis: MandiResult[] }) {
  const map = useMap();

  useEffect(() => {
    const points: [number, number][] = [
      [origin.lat, origin.lng],
      ...mandis.map((m) => [m.lat, m.lng] as [number, number]),
    ];
    if (points.length > 1) {
      map.fitBounds(points, { padding: [36, 36], maxZoom: 11 });
    }
  }, [map, origin, mandis]);

  return null;
}

export function MandiMap({ origin, mandis, winnerMandiName }: MandiMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  return (
    <div className="glass-surface rounded-2xl border border-[var(--border)]/80 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold">
          <MapPin className="h-4 w-4 text-[var(--primary)]" />
          Mandi Route &amp; Net-Earnings Map
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Origin
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> #1 Winner
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" /> Other Mandis
          </span>
        </div>
      </div>

      <div className="h-80 w-full overflow-hidden rounded-xl border border-[var(--border)]">
        {mounted ? (
          <MapContainer
            center={[origin.lat, origin.lng]}
            zoom={8}
            scrollWheelZoom={false}
            className="h-full w-full z-0"
          >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds origin={origin} mandis={mandis} />

          <Marker
            position={[origin.lat, origin.lng]}
            icon={createPinIcon("Farm", "origin")}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-bold">Your Farm Origin</p>
                <p>
                  {origin.lat.toFixed(3)}, {origin.lng.toFixed(3)}
                </p>
              </div>
            </Popup>
          </Marker>

          {mandis.map((m) => {
            const isWinner = m.mandiName === winnerMandiName || m.rank === 1;
            return (
              <div key={m.mandiId}>
                <Polyline
                  positions={[
                    [origin.lat, origin.lng],
                    [m.lat, m.lng],
                  ]}
                  pathOptions={{
                    color: isWinner ? "#16a34a" : "#64748b",
                    weight: isWinner ? 4 : 2,
                    dashArray: isWinner ? undefined : "6 6",
                    opacity: isWinner ? 0.9 : 0.65,
                  }}
                />
                <Marker
                  position={[m.lat, m.lng]}
                  icon={createPinIcon(`#${m.rank}`, isWinner ? "winner" : "other")}
                >
                  <Popup>
                    <div className="space-y-0.5 text-xs">
                      <p className="font-bold">
                        #{m.rank} {m.mandiName}
                      </p>
                      <p>
                        Net: <strong>₹{m.netEarnings.toLocaleString("en-IN")}</strong>
                      </p>
                      <p>
                        {m.distanceKm} km · {m.travelHours}h · {(m.totalLossFraction * 100).toFixed(1)}% loss
                      </p>
                    </div>
                  </Popup>
                </Marker>
              </div>
            );
          })}
          </MapContainer>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-[var(--muted-foreground)]">
            Loading interactive mandi map...
          </div>
        )}
      </div>
    </div>
  );
}
