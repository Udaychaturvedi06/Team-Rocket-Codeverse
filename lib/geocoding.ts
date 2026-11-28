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
  ghazipur: { lat: 28.6256, lng: 77.3266 },
  okhla: { lat: 28.5542, lng: 77.2724 },
  keshopur: { lat: 28.6458, lng: 77.0815 },
  kolkata: { lat: 22.5675, lng: 88.3708 },
  koley: { lat: 22.5675, lng: 88.3708 },
  barasat: { lat: 22.7228, lng: 88.4806 },
  howrah: { lat: 22.4744, lng: 88.1003 },
  bardhaman: { lat: 23.2324, lng: 87.8615 },
  hyderabad: { lat: 17.4682, lng: 78.4816 },
  bowenpally: { lat: 17.4682, lng: 78.4816 },
  gudimalkapur: { lat: 17.3865, lng: 78.4342 },
  warangal: { lat: 17.9889, lng: 79.6222 },
  nizamabad: { lat: 18.6725, lng: 78.0941 },
  chennai: { lat: 13.0694, lng: 80.1948 },
  koyambedu: { lat: 13.0694, lng: 80.1948 },
  hosur: { lat: 12.7409, lng: 77.8253 },
  coimbatore: { lat: 11.0168, lng: 76.9558 },
  madurai: { lat: 9.9391, lng: 78.1583 },
  ahmedabad: { lat: 23.0119, lng: 72.5818 },
  jamalpur: { lat: 23.0119, lng: 72.5818 },
  surat: { lat: 21.1959, lng: 72.8479 },
  rajkot: { lat: 22.3396, lng: 70.8225 },
  vadodara: { lat: 22.3302, lng: 73.2319 },
  jaipur: { lat: 26.7982, lng: 75.7647 },
  kota: { lat: 25.1469, lng: 75.8648 },
  jodhpur: { lat: 26.2562, lng: 73.0147 },
  sikar: { lat: 27.6094, lng: 75.1399 },
  ludhiana: { lat: 30.8654, lng: 75.8551 },
  jalandhar: { lat: 31.3489, lng: 75.5535 },
  amritsar: { lat: 31.6352, lng: 74.9385 },
  karnal: { lat: 29.6857, lng: 76.9905 },
  patna: { lat: 25.6119, lng: 85.1743 },
  muzaffarpur: { lat: 26.1209, lng: 85.3647 },
  bhubaneswar: { lat: 20.2442, lng: 85.7745 },
  cuttack: { lat: 20.4625, lng: 85.883 },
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
