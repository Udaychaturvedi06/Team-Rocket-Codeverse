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
 * Built-in dictionary of 55+ major Indian cities for instant, offline-safe,
 * rate-limit-free geocoding.
 */
const MAJOR_INDIAN_CITIES: Record<string, GeocodedLocation> = {
  mumbai: { lat: 19.076, lng: 72.8777, state: "Maharashtra", displayName: "Mumbai, Maharashtra" },
  "navi mumbai": { lat: 19.033, lng: 73.0297, state: "Maharashtra", displayName: "Navi Mumbai, Maharashtra" },
  thane: { lat: 19.2183, lng: 72.9781, state: "Maharashtra", displayName: "Thane, Maharashtra" },
  delhi: { lat: 28.6139, lng: 77.209, state: "Delhi", displayName: "Delhi, India" },
  bengaluru: { lat: 12.9716, lng: 77.5946, state: "Karnataka", displayName: "Bengaluru, Karnataka" },
  kolkata: { lat: 22.5726, lng: 88.3639, state: "West Bengal", displayName: "Kolkata, West Bengal" },
  chennai: { lat: 13.0827, lng: 80.2707, state: "Tamil Nadu", displayName: "Chennai, Tamil Nadu" },
  hyderabad: { lat: 17.385, lng: 78.4867, state: "Telangana", displayName: "Hyderabad, Telangana" },
  pune: { lat: 18.5204, lng: 73.8567, state: "Maharashtra", displayName: "Pune, Maharashtra" },
  ahmedabad: { lat: 23.0225, lng: 72.5714, state: "Gujarat", displayName: "Ahmedabad, Gujarat" },
  jaipur: { lat: 26.9124, lng: 75.7873, state: "Rajasthan", displayName: "Jaipur, Rajasthan" },
  surat: { lat: 21.1702, lng: 72.8311, state: "Gujarat", displayName: "Surat, Gujarat" },
  lucknow: { lat: 26.8467, lng: 80.9462, state: "Uttar Pradesh", displayName: "Lucknow, Uttar Pradesh" },
  kanpur: { lat: 26.4499, lng: 80.3319, state: "Uttar Pradesh", displayName: "Kanpur, Uttar Pradesh" },
  nagpur: { lat: 21.1458, lng: 79.0882, state: "Maharashtra", displayName: "Nagpur, Maharashtra" },
  indore: { lat: 22.7196, lng: 75.8577, state: "Madhya Pradesh", displayName: "Indore, Madhya Pradesh" },
  bhopal: { lat: 23.2599, lng: 77.4126, state: "Madhya Pradesh", displayName: "Bhopal, Madhya Pradesh" },
  patna: { lat: 25.5941, lng: 85.1376, state: "Bihar", displayName: "Patna, Bihar" },
  chandigarh: { lat: 30.7333, lng: 76.7794, state: "Chandigarh", displayName: "Chandigarh, India" },
  vadodara: { lat: 22.3072, lng: 73.1812, state: "Gujarat", displayName: "Vadodara, Gujarat" },
  nashik: { lat: 19.9975, lng: 73.7898, state: "Maharashtra", displayName: "Nashik, Maharashtra" },
  ludhiana: { lat: 30.901, lng: 75.8573, state: "Punjab", displayName: "Ludhiana, Punjab" },
  agra: { lat: 27.1767, lng: 78.0081, state: "Uttar Pradesh", displayName: "Agra, Uttar Pradesh" },
  varanasi: { lat: 25.3176, lng: 82.9739, state: "Uttar Pradesh", displayName: "Varanasi, Uttar Pradesh" },
  kochi: { lat: 9.9312, lng: 76.2673, state: "Kerala", displayName: "Kochi, Kerala" },
  coimbatore: { lat: 11.0168, lng: 76.9558, state: "Tamil Nadu", displayName: "Coimbatore, Tamil Nadu" },
  madurai: { lat: 9.9252, lng: 78.1198, state: "Tamil Nadu", displayName: "Madurai, Tamil Nadu" },
  visakhapatnam: { lat: 17.6868, lng: 83.2185, state: "Andhra Pradesh", displayName: "Visakhapatnam, Andhra Pradesh" },
  bhubaneswar: { lat: 20.2961, lng: 85.8245, state: "Odisha", displayName: "Bhubaneswar, Odisha" },
  ranchi: { lat: 23.3441, lng: 85.3096, state: "Jharkhand", displayName: "Ranchi, Jharkhand" },
  raipur: { lat: 21.2514, lng: 81.6296, state: "Chhattisgarh", displayName: "Raipur, Chhattisgarh" },
  guwahati: { lat: 26.1445, lng: 91.7362, state: "Assam", displayName: "Guwahati, Assam" },
  dehradun: { lat: 30.3165, lng: 78.0322, state: "Uttarakhand", displayName: "Dehradun, Uttarakhand" },
  thiruvananthapuram: { lat: 8.5241, lng: 76.9366, state: "Kerala", displayName: "Thiruvananthapuram, Kerala" },
  amritsar: { lat: 31.634, lng: 74.8723, state: "Punjab", displayName: "Amritsar, Punjab" },
  jalandhar: { lat: 31.326, lng: 75.5762, state: "Punjab", displayName: "Jalandhar, Punjab" },
  karnal: { lat: 29.6857, lng: 76.9905, state: "Haryana", displayName: "Karnal, Haryana" },
  gurugram: { lat: 28.4595, lng: 77.0266, state: "Haryana", displayName: "Gurugram, Haryana" },
  noida: { lat: 28.5355, lng: 77.391, state: "Uttar Pradesh", displayName: "Noida, Uttar Pradesh" },
  jodhpur: { lat: 26.2389, lng: 73.0243, state: "Rajasthan", displayName: "Jodhpur, Rajasthan" },
  kota: { lat: 25.2138, lng: 75.8648, state: "Rajasthan", displayName: "Kota, Rajasthan" },
  sikar: { lat: 27.6094, lng: 75.1399, state: "Rajasthan", displayName: "Sikar, Rajasthan" },
  rajkot: { lat: 22.3039, lng: 70.8022, state: "Gujarat", displayName: "Rajkot, Gujarat" },
  mysuru: { lat: 12.2958, lng: 76.6394, state: "Karnataka", displayName: "Mysuru, Karnataka" },
  kolar: { lat: 13.1367, lng: 78.1292, state: "Karnataka", displayName: "Kolar, Karnataka" },
  warangal: { lat: 17.9689, lng: 79.5941, state: "Telangana", displayName: "Warangal, Telangana" },
  nizamabad: { lat: 18.6725, lng: 78.0941, state: "Telangana", displayName: "Nizamabad, Telangana" },
  hosur: { lat: 12.7409, lng: 77.8253, state: "Tamil Nadu", displayName: "Hosur, Tamil Nadu" },
  howrah: { lat: 22.5958, lng: 88.2636, state: "West Bengal", displayName: "Howrah, West Bengal" },
  barasat: { lat: 22.7228, lng: 88.4806, state: "West Bengal", displayName: "Barasat, West Bengal" },
  bardhaman: { lat: 23.2324, lng: 87.8615, state: "West Bengal", displayName: "Bardhaman, West Bengal" },
  muzaffarpur: { lat: 26.1209, lng: 85.3647, state: "Bihar", displayName: "Muzaffarpur, Bihar" },
  cuttack: { lat: 20.4625, lng: 85.883, state: "Odisha", displayName: "Cuttack, Odisha" },
  gwalior: { lat: 26.2183, lng: 78.1828, state: "Madhya Pradesh", displayName: "Gwalior, Madhya Pradesh" },
  jabalpur: { lat: 23.1815, lng: 79.9864, state: "Madhya Pradesh", displayName: "Jabalpur, Madhya Pradesh" },
  ujjain: { lat: 23.1765, lng: 75.7885, state: "Madhya Pradesh", displayName: "Ujjain, Madhya Pradesh" },
  sehore: { lat: 23.2032, lng: 77.0844, state: "Madhya Pradesh", displayName: "Sehore, Madhya Pradesh" },
  dewas: { lat: 22.9676, lng: 76.0534, state: "Madhya Pradesh", displayName: "Dewas, Madhya Pradesh" },
  aurangabad: { lat: 19.8762, lng: 75.3433, state: "Maharashtra", displayName: "Aurangabad, Maharashtra" },
  solapur: { lat: 17.6599, lng: 75.9064, state: "Maharashtra", displayName: "Solapur, Maharashtra" },
};

const CITY_ALIASES: Record<string, string> = {
  bombay: "mumbai",
  calcutta: "kolkata",
  bangalore: "bengaluru",
  blr: "bengaluru",
  madras: "chennai",
  poona: "pune",
  baroda: "vadodara",
  "new delhi": "delhi",
  ncr: "delhi",
  trivandrum: "thiruvananthapuram",
  cochin: "kochi",
  benaras: "varanasi",
  banaras: "varanasi",
  kashi: "varanasi",
  vizag: "visakhapatnam",
  gauhati: "guwahati",
  mysore: "mysuru",
  gurgaon: "gurugram",
  burdwan: "bardhaman",
};

/**
 * Built-in coordinate dictionary for major Indian APMCs to avoid
 * Nominatim 1 req/sec rate limits during live Agmarknet lookups.
 */
const APMC_COORDS: Record<string, LatLng> = {
  lasalgaon: { lat: 20.1456, lng: 74.2292 },
  nashik: { lat: 20.0063, lng: 73.791 },
  pune: { lat: 18.4985, lng: 73.869 },
  vashi: { lat: 19.0688, lng: 73.0085 },
  mumbai: { lat: 18.975, lng: 72.835 },
  thane: { lat: 19.2403, lng: 73.1305 },
  kalyan: { lat: 19.2403, lng: 73.1305 },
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

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function matchLocalCity(normalized: string): GeocodedLocation | null {
  // 1. Exact match in canonical cities or aliases
  if (MAJOR_INDIAN_CITIES[normalized]) {
    return MAJOR_INDIAN_CITIES[normalized];
  }
  const aliasTarget = CITY_ALIASES[normalized];
  if (aliasTarget && MAJOR_INDIAN_CITIES[aliasTarget]) {
    return MAJOR_INDIAN_CITIES[aliasTarget];
  }

  // 2. Do not fuzzy-match 6-digit pincodes or very short queries
  if (/^\d{6}$/.test(normalized) || normalized.length < 4) {
    return null;
  }

  const maxDist = normalized.length >= 6 ? 2 : 1;
  let bestMatch: GeocodedLocation | null = null;
  let bestDist = Infinity;

  for (const [cityKey, loc] of Object.entries(MAJOR_INDIAN_CITIES)) {
    const d = levenshtein(normalized, cityKey);
    if (d <= maxDist && d < bestDist) {
      bestDist = d;
      bestMatch = loc;
    }
  }

  for (const [aliasKey, canonicalKey] of Object.entries(CITY_ALIASES)) {
    const d = levenshtein(normalized, aliasKey);
    if (d <= maxDist && d < bestDist && MAJOR_INDIAN_CITIES[canonicalKey]) {
      bestDist = d;
      bestMatch = MAJOR_INDIAN_CITIES[canonicalKey];
    }
  }

  return bestMatch;
}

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
 * Geocodes any Indian city, town, or 6-digit pincode.
 * Resolves 55+ major cities, aliases, and typos locally before falling back to Nominatim.
 */
export async function geocodeUserLocation(
  query: string
): Promise<GeocodedLocation | null> {
  const normalized = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized) return null;

  const cached = userCache.get(normalized);
  if (cached) return cached;

  const localMatch = matchLocalCity(normalized);
  if (localMatch) {
    userCache.set(normalized, localMatch);
    return localMatch;
  }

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
