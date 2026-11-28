import { calculateSpoilage, kgToQuintals } from "./spoilage";
import { calculateSoloTransport } from "./transport";
import type { CompareWinner, MandiInfo, MandiResult, WaterfallStep } from "./types";

export interface MandiCandidateInput {
  mandi: MandiInfo;
  distanceKm: number;
  travelHours: number;
  routingSource: "osrm" | "haversine_fallback";
  tempC: number;
  modalPricePerQuintal: number;
}

export interface RankMandisInput {
  crop: string;
  quantityKg: number;
  candidates: MandiCandidateInput[];
}

export interface RankMandisOutput {
  results: MandiResult[];
  winner: CompareWinner;
}

/**
 * Evaluates all candidate mandis by Net Earnings (Gross - Spoilage - Transport),
 * sorts descending, and builds a plain-language winner explanation.
 */
export function rankMandis({
  crop,
  quantityKg,
  candidates,
}: RankMandisInput): RankMandisOutput {
  if (candidates.length === 0) {
    throw new Error("At least one mandi candidate is required for ranking");
  }

  const quantityQuintals = kgToQuintals(quantityKg);

  const evaluated = candidates.map((c) => {
    const grossValue = Math.round(quantityQuintals * c.modalPricePerQuintal);
    const spoilage = calculateSpoilage(crop, c.travelHours, c.tempC);
    const expectedSaleValue = Math.round(
      grossValue * (1 - spoilage.totalLossFraction)
    );
    const lossValue = grossValue - expectedSaleValue;

    const { vehicleList, cost: transportCost } = calculateSoloTransport(
      c.distanceKm,
      quantityKg
    );
    const netEarnings = expectedSaleValue - transportCost;

    const waterfall: WaterfallStep[] = [
      { label: "Gross Value", amount: grossValue, type: "positive" },
      { label: "Spoilage Loss", amount: -lossValue, type: "negative" },
      { label: "Transport", amount: -transportCost, type: "negative" },
      { label: "Net Earnings", amount: netEarnings, type: "total" },
    ];

    return {
      mandiId: c.mandi.id,
      mandiName: c.mandi.name,
      district: c.mandi.district,
      lat: c.mandi.lat,
      lng: c.mandi.lng,
      distanceKm: Number(c.distanceKm.toFixed(1)),
      travelHours: Number(c.travelHours.toFixed(2)),
      routingSource: c.routingSource,
      tempC: Number(c.tempC.toFixed(1)),
      modalPricePerQuintal: Math.round(c.modalPricePerQuintal),
      quantityQuintals: Number(quantityQuintals.toFixed(2)),
      grossValue,
      baselineLossFraction: spoilage.baselineLossFraction,
      journeyLossFraction: spoilage.journeyLossFraction,
      totalLossFraction: spoilage.totalLossFraction,
      lossValue,
      expectedSaleValue,
      transportCost,
      vehicleClass: vehicleList.join(" + "),
      vehicleList,
      netEarnings,
      rank: 0,
      waterfall,
    } satisfies MandiResult;
  });

  evaluated.sort((a, b) => {
    if (b.netEarnings !== a.netEarnings) {
      return b.netEarnings - a.netEarnings;
    }
    return a.distanceKm - b.distanceKm;
  });

  const results = evaluated.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const top = results[0];
  const nearest = [...results].sort((a, b) => a.distanceKm - b.distanceKm)[0];
  const highestListed = [...results].sort(
    (a, b) => b.modalPricePerQuintal - a.modalPricePerQuintal
  )[0];

  const extraVsNearest = top.netEarnings - nearest.netEarnings;
  const explanation = buildWinnerExplanation(top, nearest, highestListed, extraVsNearest);

  return {
    results,
    winner: {
      mandiName: top.mandiName,
      extraVsNearest,
      explanation,
    },
  };
}

function buildWinnerExplanation(
  top: MandiResult,
  nearest: MandiResult,
  highestListed: MandiResult,
  extraVsNearest: number
): string {
  const parts: string[] = [];

  if (highestListed.mandiId !== top.mandiId) {
    parts.push(
      `${highestListed.mandiName} lists the highest price (₹${highestListed.modalPricePerQuintal.toLocaleString(
        "en-IN"
      )}/qtl), but ${highestListed.travelHours.toFixed(1)}h of transit at ${
        highestListed.tempC
      }°C causes ₹${highestListed.lossValue.toLocaleString(
        "en-IN"
      )} in spoilage and ₹${highestListed.transportCost.toLocaleString(
        "en-IN"
      )} in transport.`
    );
  }

  if (top.mandiId === nearest.mandiId) {
    parts.push(
      `${top.mandiName} is both the nearest and highest-netting option at ₹${top.netEarnings.toLocaleString(
        "en-IN"
      )}, avoiding excess heat spoilage.`
    );
  } else {
    parts.push(
      `${top.mandiName} nets ₹${top.netEarnings.toLocaleString(
        "en-IN"
      )} — ₹${extraVsNearest.toLocaleString("en-IN")} more than nearest ${
        nearest.mandiName
      }.`
    );
  }

  return parts.join(" ");
}
