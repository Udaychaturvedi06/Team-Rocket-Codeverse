import snapshotData from "@/data/snapshots/mp-prices.json";

export interface CachedPriceResult {
  pricesByMandi: Record<string, number>;
  priceDate: string;
  priceSource: "cache";
}

interface SnapshotSchema {
  priceDate: string;
  state: string;
  crops: Record<string, Record<string, number>>;
}

export function getCachedMandiPrices(crop: string): CachedPriceResult {
  const snapshot = snapshotData as SnapshotSchema;
  const cropPrices =
    snapshot.crops[crop] ?? snapshot.crops["Tomato"] ?? {};

  return {
    pricesByMandi: { ...cropPrices },
    priceDate: snapshot.priceDate,
    priceSource: "cache",
  };
}
