import type { LatLng } from "./types";

export interface GeocodedLocation {
  lat: number;
  lng: number;
  state: string;
  displayName: string;
}

interface NominatimItem {
  lat?: string;
  lon?: string;
  display_name?: string;
  address?: {
    state?: string;
    city?: string;
    town?: string;
    village?: string;
    county?: string;
  };
}

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";
const USER_AGENT = "AgriTwin-Hackathon-MVP/1.0";
const GEOCODE_TIMEOUT_MS = 4000;

const userCache = new Map<string, GeocodedLocation>();
const mandiCache = new Map<string, LatLng>();

async function queryNominatim(query: string): Promise<NominatimItem | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEOCODE_TIMEOUT_MS);

  try {
    const url = new URL(NOMINATIM_BASE);
    url.searchParams.set("format", "json");
    url.searchParams.set("countrycodes", "in");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("limit", "1");
    url.searchParams.set("q", query);

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const items = (await res.json()) as NominatimItem[];
    return items[0] ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Geocodes any Indian city, town, or 6-digit pincode via OpenStreetMap Nominatim.
 */
export async function geocodeUserLocation(
  query: string
): Promise<GeocodedLocation | null> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const cached = userCache.get(normalized);
  if (cached) return cached;

  const item = await queryNominatim(query.trim());
  if (!item?.lat || !item?.lon) return null;

  const lat = Number(item.lat);
  const lng = Number(item.lon);
  const state = item.address?.state?.trim();

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !state) {
    return null;
  }

  const result: GeocodedLocation = {
    lat,
    lng,
    state,
    displayName: item.display_name ?? query.trim(),
  };

  userCache.set(normalized, result);
  return result;
}

/**
 * Resolves mandi coordinates on-the-fly with a 4s timeout and in-memory cache.
 */
export async function geocodeMandi(
  marketName: string,
  district: string,
  state: string
): Promise<LatLng | null> {
  const key = `${marketName}|${district}|${state}`.toLowerCase();
  const cached = mandiCache.get(key);
  if (cached) return cached;

  // Clean common Agmarknet suffixes like "(APMC)" or "(F&V)" for better OSM matching
  const cleanMarket = marketName.replace(/\([^)]*\)/g, "").trim();
  const candidates = [
    `${cleanMarket}, ${district}, ${state}, India`,
    `${district}, ${state}, India`,
  ];

  for (const q of candidates) {
    const item = await queryNominatim(q);
    if (item?.lat && item?.lon) {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const coords = { lat, lng };
        mandiCache.set(key, coords);
        return coords;
      }
    }
  }

  return null;
}
