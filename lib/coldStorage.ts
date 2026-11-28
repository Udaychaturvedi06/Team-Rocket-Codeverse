import rawColdStorages from "@/data/cold-storages.json";

export interface ColdStorageUnit {
  name: string;
  district: string;
  state: string;
  source: string;
}

const COLD_STORAGES = rawColdStorages as ColdStorageUnit[];

const SUPPORTED_STATES = [
  "Chhattisgarh",
  "Madhya Pradesh",
  "Karnataka",
  "Haryana",
  "Odisha",
  "Maharashtra",
  "West Bengal",
  "Himachal Pradesh",
] as const;

/**
 * Extracts best-effort city and state from CompareMeta.resolvedLocationName
 * (e.g. "Bhopal, Madhya Pradesh" or "Nashik, Maharashtra, India").
 */
export function resolveCityAndState(
  resolvedLocationName?: string,
  locationQuery?: string,
  fallbackState?: string
): { city: string; state: string } {
  const parts = (resolvedLocationName ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const matchedState =
    parts.find((p) =>
      SUPPORTED_STATES.some((s) => s.toLowerCase() === p.toLowerCase())
    ) ??
    SUPPORTED_STATES.find((s) =>
      (resolvedLocationName ?? "").toLowerCase().includes(s.toLowerCase())
    ) ??
    fallbackState ??
    "";

  const city = parts[0] || locationQuery?.trim() || "Bhopal";
  return { city, state: matchedState };
}

/**
 * Returns up to `limit` NHB-assisted cold storages for the searched city/state.
 * Prioritizes district/place matches with `city`, then fills remaining slots
 * from the same `state`. Returns [] cleanly if the state is not in the 8-state dataset.
 */
export function getNearbyColdStorages(
  city: string,
  state: string,
  limit = 5
): ColdStorageUnit[] {
  const normState = state.trim().toLowerCase();
  if (!normState) return [];

  const stateMatches = COLD_STORAGES.filter(
    (u) => u.state.toLowerCase() === normState
  );
  if (stateMatches.length === 0) return [];

  const normCity = city.trim().toLowerCase();
  if (!normCity) return stateMatches.slice(0, limit);

  const districtMatches: ColdStorageUnit[] = [];
  const otherStateUnits: ColdStorageUnit[] = [];

  for (const unit of stateMatches) {
    const dist = unit.district.toLowerCase();
    if (dist === normCity || dist.includes(normCity) || normCity.includes(dist)) {
      districtMatches.push(unit);
    } else {
      otherStateUnits.push(unit);
    }
  }

  return [...districtMatches, ...otherStateUnits].slice(0, limit);
}
