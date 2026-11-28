import { z } from "zod";
import cropRegistryData from "@/data/cropRegistry.json";
import { ROUTING_CONFIG } from "./config";
import { calculateSpoilage } from "./spoilage";
import { selectVehicleCombination } from "./transport";

export const SeasonSchema = z.enum(["Kharif", "Rabi", "Zaid"]);
export type Season = z.infer<typeof SeasonSchema>;

export const IrrigationInputSchema = z.enum(["Irrigated", "Rainfed", "Both"]);
export type IrrigationInput = z.infer<typeof IrrigationInputSchema>;

export const CropRecommendRequestSchema = z.object({
  season: SeasonSchema,
  landAreaHa: z.number().positive().max(100),
  irrigation: IrrigationInputSchema,
  avgDistanceKm: z.number().nonnegative().max(1000),
  avgTempC: z.number().min(-5).max(55),
  exploreAll: z.boolean().optional().default(false),
});
export type CropRecommendRequest = z.infer<typeof CropRecommendRequestSchema>;

export interface CropRegistryEntry {
  id: string;
  name: string;
  nameHi: string;
  aliases: string[];
  category: "Vegetable" | "Cereal" | "Pulse" | "Oilseed";
  seasons: Season[];
  irrigation: "Irrigated" | "Rainfed" | "Both";
  perishability: "high" | "medium" | "low";
  yieldKgPerHa: number;
  costOfCultivationPerHa: number;
  baselineLossPct: number;
  priceRangePerKg: { low: number; avg: number; high: number };
  priceRisk: "Stable" | "Volatile";
  confidenceTier: "A" | "B" | "C";
  source: string;
  retrievedAt: string;
}

export interface CropScenarioResult {
  pricePerKg: number;
  grossPerHa: number;
  spoilageLossPct: number;
  afterLossPerHa: number;
  transportCostPerHa: number;
  cultivationCostPerHa: number;
  netPerHa: number;
  farmProfit: number;
}

export interface RankedCropResult {
  rank: number;
  crop: CropRegistryEntry;
  vehicleLabels: string[];
  spoilageLossPct: number;
  transportCostPerHa: number;
  scenarios: {
    low: CropScenarioResult;
    avg: CropScenarioResult;
    high: CropScenarioResult;
  };
}

export interface CropRecommendResponse {
  recommendations: RankedCropResult[];
  meta: {
    season: Season;
    landAreaHa: number;
    irrigation: IrrigationInput;
    avgDistanceKm: number;
    avgTempC: number;
    exploreAll: boolean;
    totalCandidates: number;
    generatedAt: string;
    disclaimer: string;
  };
  assumptions: string[];
}

const PERISHABILITY_PARAMS: Record<
  CropRegistryEntry["perishability"],
  { k: number; q10: number }
> = {
  high: { k: 0.045, q10: 2.5 },
  medium: { k: 0.008, q10: 1.6 },
  low: { k: 0.001, q10: 1.2 },
};

function matchesIrrigation(
  cropIrrigation: CropRegistryEntry["irrigation"],
  userIrrigation: IrrigationInput
): boolean {
  if (userIrrigation === "Both" || cropIrrigation === "Both") return true;
  return cropIrrigation === userIrrigation;
}

export function rankCrops(
  input: CropRecommendRequest,
  registry: CropRegistryEntry[] = cropRegistryData as CropRegistryEntry[]
): CropRecommendResponse {
  const candidates = input.exploreAll
    ? registry
    : registry.filter(
        (c) =>
          c.seasons.includes(input.season) &&
          matchesIrrigation(c.irrigation, input.irrigation)
      );

  const transitHours = input.avgDistanceKm / ROUTING_CONFIG.avgSpeedKmH;

  const evaluated = candidates.map((crop) => {
    const pParams = PERISHABILITY_PARAMS[crop.perishability];
    const spoilage = calculateSpoilage(crop.name, transitHours, input.avgTempC, {
      baselineLoss: crop.baselineLossPct / 100,
      k: pParams.k,
      q10: pParams.q10,
      tRefC: 20,
    });
    const spoilageLossPct = Number((spoilage.totalLossFraction * 100).toFixed(2));

    const vehicleCombo = selectVehicleCombination(
      crop.yieldKgPerHa,
      input.avgDistanceKm
    );
    const transportCostPerHa = vehicleCombo.totalCost;

    const computeScenario = (pricePerKg: number): CropScenarioResult => {
      const grossPerHa = Math.round(crop.yieldKgPerHa * pricePerKg);
      const afterLossPerHa = Math.round(
        grossPerHa * (1 - spoilageLossPct / 100)
      );
      const netPerHa =
        afterLossPerHa - transportCostPerHa - crop.costOfCultivationPerHa;
      const farmProfit = Math.round(netPerHa * input.landAreaHa);

      return {
        pricePerKg,
        grossPerHa,
        spoilageLossPct,
        afterLossPerHa,
        transportCostPerHa,
        cultivationCostPerHa: crop.costOfCultivationPerHa,
        netPerHa,
        farmProfit,
      };
    };

    return {
      rank: 0,
      crop,
      vehicleLabels: vehicleCombo.labels,
      spoilageLossPct,
      transportCostPerHa,
      scenarios: {
        low: computeScenario(crop.priceRangePerKg.low),
        avg: computeScenario(crop.priceRangePerKg.avg),
        high: computeScenario(crop.priceRangePerKg.high),
      },
    } satisfies RankedCropResult;
  });

  evaluated.sort((a, b) => b.scenarios.avg.netPerHa - a.scenarios.avg.netPerHa);

  const recommendations = evaluated.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  return {
    recommendations,
    meta: {
      season: input.season,
      landAreaHa: input.landAreaHa,
      irrigation: input.irrigation,
      avgDistanceKm: input.avgDistanceKm,
      avgTempC: input.avgTempC,
      exploreAll: input.exploreAll ?? false,
      totalCandidates: recommendations.length,
      generatedAt: new Date().toISOString(),
      disclaimer:
        "Indicative pre-harvest estimates combining NABCONS 2022 post-harvest loss baselines, DES/ICAR cultivation costs, and historical seasonal price bands. Actual yields and mandi realizations vary.",
    },
    assumptions: [
      "Post-harvest + transit spoilage uses calculateSpoilage() with NABCONS 2022 crop baselines and Q10 temperature decay.",
      `Transit duration estimated from avgDistanceKm at ${ROUTING_CONFIG.avgSpeedKmH} km/h average speed.`,
      "Transport cost per hectare uses selectVehicleCombination() for the crop's expected yield (kg/ha).",
      "LOW / AVG / HIGH scenarios represent 25th, 50th, and 75th percentile historical seasonal mandi prices.",
    ],
  };
}
