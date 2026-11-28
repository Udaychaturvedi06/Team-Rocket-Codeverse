import { MANDI_API_CONFIG } from "@/lib/config";
import type { MandiInfo } from "@/lib/types";
import { getCachedMandiPrices } from "./cache";

export interface MandiPricesResult {
  pricesByMandi: Record<string, number>;
  priceSource: "live" | "cache";
  priceDate: string;
}

interface DataGovRecord {
  market?: string;
  modal_price?: string | number;
  arrival_date?: string;
}

/**
 * Fetches modal prices from data.gov.in Agmarknet API with an 8-second timeout.
 * Falls back to committed JSON snapshot if DATA_GOV_API_KEY is missing,
 * request times out, or live data does not cover the requested mandis.
 */
export async function fetchMandiPrices(
  crop: string,
  state: string,
  mandis: MandiInfo[]
): Promise<MandiPricesResult> {
  const apiKey = process.env.DATA_GOV_API_KEY;
  const cached = getCachedMandiPrices(crop);

  if (!apiKey || apiKey === "your_data_gov_in_api_key_here") {
    return cached;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MANDI_API_CONFIG.timeoutMs);

  try {
    const url = new URL(MANDI_API_CONFIG.baseUrl);
    url.searchParams.set("api-key", apiKey);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "50");
    url.searchParams.set("filters[state]", state);
    url.searchParams.set("filters[commodity]", crop);

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: 900 },
    });

    if (!res.ok) {
      return cached;
    }

    const json = (await res.json()) as { records?: DataGovRecord[] };
    const records = json.records ?? [];
    if (records.length === 0) {
      return cached;
    }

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

    if (!matchedAny) {
      return cached;
    }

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
