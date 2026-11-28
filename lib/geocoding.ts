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

/**
 * Built-in coordinate dictionary for major Indian APMCs to avoid
 * Nominatim 1 req/sec rate limits during live Agmarknet lookups.
 */
const APMC_COORDS: Record<string, LatLng> = {
  lasalgaon: { lat: 20.1456, lng: 74.2292 },
  nashik: { lat: 20.0063, lng: 73.791 },
  pune: { lat: 18.4985, lng: 73.869 },
  vashi: { lat: 19.0688, lng: 73.0085 },
  mumbai: { lat: 19.0688, lng: 73.0085 },
  nagpur: { lat: 21.1458, lng: 79.0882 },
  lucknow: { lat: 26.8685, lng: 80.8695 },
  kanpur: { lat: 26.4256, lng: 80.3832 },
  agra: { lat: 27.2116, lng: 77.9498 },
  varanasi: { lat: 25.3176, lng: 82.9739 },
  kolar: { lat: 13.1367, lng: 78.1292 },
  bengaluru: { lat: 13.0285, lng: 77.5409 },
  bangalore: { lat: 13.0285, lng: 77.5409 },
  mysuru: { lat: 12.2634, lng: 76.6478 },
  azadpur: { lat: 28.7147, lng: 77.1726 },
  ahmedabad: { lat: 22.9968, lng: 72.5484 },
  surat: { lat: 21.1702, lng: 72.8311 },
  jaipur: { lat: 26.7982, lng: 75.7647 },
  ludhiana: { lat: 30.8654, lng: 75.8551 },
  bhopal: { lat: 23.2905, lng: 77.4036 },
  sehore: { lat: 23.2032, lng: 77.0844 },
  indore: { lat: 22.6812, lng: 75.8535 },
  dewas: { lat: 22.9676, lng: 76.0534 },
};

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

  // Check built-in APMC coordinate dictionary first
  const lowerMarket = marketName.toLowerCase();
  const lowerDistrict = district.toLowerCase();
  for (const [apmcKey, coords] of Object.entries(APMC_COORDS)) {
    if (lowerMarket.includes(apmcKey) || lowerDistrict.includes(apmcKey)) {
      mandiCache.set(key, coords);
      return coords;
    }
  }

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
