import { ROUTING_CONFIG } from "./config";
import { haversineKm } from "./transport";
import type { LatLng } from "./types";

export interface RouteInfo {
  distanceKm: number;
  travelHours: number;
  routingSource: "osrm" | "haversine_fallback";
}

interface OsrmResponse {
  code?: string;
  routes?: Array<{
    distance?: number;
    duration?: number;
  }>;
}

/**
 * Fetches road distance & duration from OSRM public API.
 * Falls back to Haversine * 1.3 circuity factor at 38 km/h average speed.
 */
export async function getRouteInfo(
  origin: LatLng,
  destination: LatLng
): Promise<RouteInfo> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ROUTING_CONFIG.timeoutMs);

  try {
    const url = `${ROUTING_CONFIG.osrmBaseUrl}/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=false`;
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return haversineFallback(origin, destination);
    }

    const json = (await res.json()) as OsrmResponse;
    const route = json.routes?.[0];
    if (
      json.code !== "Ok" ||
      !route ||
      typeof route.distance !== "number" ||
      typeof route.duration !== "number"
    ) {
      return haversineFallback(origin, destination);
    }

    return {
      distanceKm: Number((route.distance / 1000).toFixed(1)),
      travelHours: Number((route.duration / 3600).toFixed(2)),
      routingSource: "osrm",
    };
  } catch {
    return haversineFallback(origin, destination);
  } finally {
    clearTimeout(timer);
  }
}

function haversineFallback(origin: LatLng, destination: LatLng): RouteInfo {
  const straightKm = haversineKm(origin, destination);
  const distanceKm = Number(
    (straightKm * ROUTING_CONFIG.circuityFactor).toFixed(1)
  );
  const travelHours = Number(
    (distanceKm / ROUTING_CONFIG.avgSpeedKmH).toFixed(2)
  );

  return {
    distanceKm,
    travelHours,
    routingSource: "haversine_fallback",
  };
}
