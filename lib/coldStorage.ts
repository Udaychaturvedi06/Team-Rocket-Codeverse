import rawColdStorages from "@/data/cold-storages.json";

export interface ColdStorageUnit {
  name: string;
  district: string;
  state: string;
  source: string;
}

const COLD_STORAGES = rawColdStorages as ColdStorageUnit[];

const SUPPORTED_STATES = Array.from(
  new Set(COLD_STORAGES.map((u) => u.state))
);

const STATE_ALIASES: Record<string, string> = {
  "nct of delhi": "Delhi",
  "new delhi": "Delhi",
  uttrakhand: "Uttarakhand",
  orissa: "Odisha",
  "jammu and kashmir": "Jammu & Kashmir",
};

function normalizeStateName(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (STATE_ALIASES[lower]) return STATE_ALIASES[lower];
  const exact = SUPPORTED_STATES.find((s) => s.toLowerCase() === lower);
  return exact ?? raw.trim();
}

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

  const matchedPart = parts.find((p) => {
    const norm = normalizeStateName(p);
    return SUPPORTED_STATES.some((s) => s.toLowerCase() === norm.toLowerCase());
  });

  const matchedState =
    (matchedPart ? normalizeStateName(matchedPart) : undefined) ??
    SUPPORTED_STATES.find((s) =>
      (resolvedLocationName ?? "").toLowerCase().includes(s.toLowerCase())
    ) ??
    normalizeStateName(fallbackState ?? "");

  const city = parts[0] || locationQuery?.trim() || "Bhopal";
  return { city, state: matchedState };
}

/**
 * Returns up to `limit` NHB-assisted cold storages for the searched city/state.
 * Prioritizes district/place matches with `city`, then fills remaining slots
 * from the same `state`. Returns [] cleanly if the state is not in the dataset.
 */
export function getNearbyColdStorages(
  city: string,
  state: string,
  limit = 5
): ColdStorageUnit[] {
  const normState = normalizeStateName(state).toLowerCase();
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
