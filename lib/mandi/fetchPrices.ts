import { CROP_CONFIG, MANDI_API_CONFIG } from "@/lib/config";
import type { MandiInfo } from "@/lib/types";
import { getCachedMandiPrices } from "./cache";

export interface MandiPricesResult {
  pricesByMandi: Record<string, number>;
  priceSource: "live" | "cache";
  priceDate: string;
}

export interface LiveMarketQuote {
  market: string;
  district: string;
  state: string;
  modalPricePerQuintal: number;
  arrivalDate: string;
}

export interface LiveStateMarketsResult {
  markets: LiveMarketQuote[];
  priceSource: "live";
  priceDate: string;
}

interface DataGovRecord {
  state?: string;
  district?: string;
  market?: string;
  modal_price?: string | number;
  arrival_date?: string;
}

const STATE_NAME_MAP: Record<string, string> = {
  delhi: "NCT of Delhi",
  "new delhi": "NCT of Delhi",
  orissa: "Odisha",
  uttaranchal: "Uttarakhand",
  pondicherry: "Puducherry",
};

export function normalizeAgmarknetState(state: string): string {
  const trimmed = state.trim();
  return STATE_NAME_MAP[trimmed.toLowerCase()] ?? trimmed;
}

function getDataGovApiKey(): string | undefined {
  const key = process.env.DATA_GOV_API_KEY || process.env.DATA_GOV_IN_API_KEY;
  if (!key || key === "your_data_gov_in_api_key_here") return undefined;
  return key;
}

function parseArrivalDateScore(dateStr?: string): number {
  if (!dateStr) return 0;
  // Agmarknet typically uses DD/MM/YYYY or YYYY-MM-DD
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateStr.trim());
  if (ddmmyyyy) {
    return Date.parse(`${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`) || 0;
  }
  return Date.parse(dateStr) || 0;
}

/**
 * Fetches modal prices for a fixed list of mandis (e.g. calibrated Bhopal/MP demo).
 * Falls back to committed JSON snapshot if key is missing or request fails.
 */
export async function fetchMandiPrices(
  crop: string,
  state: string,
  mandis: MandiInfo[]
): Promise<MandiPricesResult> {
  const apiKey = getDataGovApiKey();
  const cached = getCachedMandiPrices(crop);

  if (!apiKey) {
    return cached;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MANDI_API_CONFIG.timeoutMs);

  try {
    const normalizedState = normalizeAgmarknetState(state);
    const agmarknetCrop = CROP_CONFIG[crop]?.agmarknetCommodity ?? crop;
    const url = new URL(MANDI_API_CONFIG.baseUrl);
    url.searchParams.set("api-key", apiKey);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "50");
    url.searchParams.set("filters[state]", normalizedState);
    url.searchParams.set("filters[commodity]", agmarknetCrop);

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: 900 },
    });

    if (!res.ok) return cached;

    const json = (await res.json()) as { records?: DataGovRecord[] };
    const records = json.records ?? [];
    if (records.length === 0) return cached;

    const merged: Record<string, number> = { ...cached.pricesByMandi };
    let matchedAny = false;
    let latestDate = cached.priceDate;

    for (const mandi of mandis) {
      const target = mandi.agmarknetMarket.toLowerCase();
      const match = records.find((r) =>
        (r.market ?? "").toLowerCase().includes(target)
      );
      if (match && match.modal_price !== undefined) {
        const parsedPrice = Number(match.modal_price);
        if (Number.isFinite(parsedPrice) && parsedPrice > 0) {
          merged[mandi.id] = parsedPrice;
          matchedAny = true;
          if (match.arrival_date) {
            latestDate = match.arrival_date;
          }
        }
      }
    }

    if (!matchedAny) return cached;

    return {
      pricesByMandi: merged,
      priceSource: "live",
      priceDate: latestDate,
    };
  } catch {
    return cached;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Dynamic Pan-India discovery: fetches live Agmarknet quotes for any state & crop,
 * returning up to `maxMarkets` distinct markets sorted by most recent arrival_date.
 */
export async function fetchLiveMarketsForState(
  crop: string,
  state: string,
  maxMarkets = 4
): Promise<LiveStateMarketsResult | null> {
  const apiKey = getDataGovApiKey();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MANDI_API_CONFIG.timeoutMs);

  try {
    const normalizedState = normalizeAgmarknetState(state);
    const agmarknetCrop = CROP_CONFIG[crop]?.agmarknetCommodity ?? crop;
    const url = new URL(MANDI_API_CONFIG.baseUrl);
    url.searchParams.set("api-key", apiKey);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "50");
    url.searchParams.set("filters[state]", normalizedState);
    url.searchParams.set("filters[commodity]", agmarknetCrop);

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: 900 },
    });

    if (!res.ok) return null;

    const json = (await res.json()) as { records?: DataGovRecord[] };
    const records = (json.records ?? [])
      .filter((r) => {
        const price = Number(r.modal_price);
        return Boolean(r.market && r.district && Number.isFinite(price) && price > 0);
      })
      .sort(
        (a, b) =>
          parseArrivalDateScore(b.arrival_date) -
          parseArrivalDateScore(a.arrival_date)
      );

    if (records.length === 0) return null;

    const seen = new Set<string>();
    const markets: LiveMarketQuote[] = [];

    for (const r of records) {
      const marketName = r.market!.trim();
      const key = marketName.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      markets.push({
        market: marketName,
        district: r.district!.trim(),
        state: (r.state ?? state).trim(),
        modalPricePerQuintal: Math.round(Number(r.modal_price)),
        arrivalDate: r.arrival_date?.trim() || new Date().toISOString().slice(0, 10),
      });

      if (markets.length >= maxMarkets) break;
    }

    if (markets.length === 0) return null;

    return {
      markets,
      priceSource: "live",
      priceDate: markets[0].arrivalDate,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
