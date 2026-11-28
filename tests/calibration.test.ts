import { describe, expect, it } from "vitest";
import mandisData from "@/data/mandis.json";
import farmersData from "@/data/farmers.json";
import { DEFAULT_DEMO_ORIGINS, ROUTING_CONFIG, WEATHER_CONFIG } from "@/lib/config";
import { getCachedMandiPrices } from "@/lib/mandi/cache";
import { simulatePooling } from "@/lib/pooling";
import { rankMandis, type MandiCandidateInput } from "@/lib/ranking";
import { haversineKm } from "@/lib/transport";
import type { Farmer, MandiInfo } from "@/lib/types";

describe("Bhopal Default Demo Calibration", () => {
  const bhopalOrigin = DEFAULT_DEMO_ORIGINS[0];
  const mandis = mandisData as MandiInfo[];
  const prices = getCachedMandiPrices("Tomato").pricesByMandi;

  function buildOfflineCandidates(tempOffsetC: number): MandiCandidateInput[] {
    return mandis.map((mandi) => {
      const distanceKm = Number(
        (
          haversineKm(bhopalOrigin, { lat: mandi.lat, lng: mandi.lng }) *
          ROUTING_CONFIG.circuityFactor
        ).toFixed(1)
      );
      const travelHours = Number(
        (distanceKm / ROUTING_CONFIG.avgSpeedKmH).toFixed(2)
      );
      return {
        mandi,
        distanceKm,
        travelHours,
        routingSource: "haversine_fallback",
        tempC: WEATHER_CONFIG.fallbackTempC + tempOffsetC,
        modalPricePerQuintal: prices[mandi.id],
      };
    });
  }

  it("ranks mid-distance Sehore Mandi #1 over nearest Bhopal and farthest Indore at 34°C", () => {
    const { results, winner } = rankMandis({
      crop: "Tomato",
      quantityKg: 500,
      candidates: buildOfflineCandidates(0),
    });

    expect(results[0].mandiId).toBe("sehore-mandi");
    expect(winner.extraVsNearest).toBeGreaterThan(0);

    const indore = results.find((r) => r.mandiId === "indore-choithram")!;
    expect(indore.netEarnings).toBeLessThan(results[0].netEarnings);
  });

  it("shifts ranking when +5°C heatwave is applied (nearest Bhopal overtakes Sehore)", () => {
    const { results: hotResults } = rankMandis({
      crop: "Tomato",
      quantityKg: 500,
      candidates: buildOfflineCandidates(5),
    });

    expect(hotResults[0].mandiId).toBe("bhopal-karond");
  });

  it("matches >= 2 compatible farmers and rejects >= 2 incompatible farmers from data/farmers.json", () => {
    const { results } = rankMandis({
      crop: "Tomato",
      quantityKg: 500,
      candidates: buildOfflineCandidates(0),
    });
    const winnerMandi = mandis.find((m) => m.id === results[0].mandiId)!;

    const pooling = simulatePooling({
      userCrop: "Tomato",
      userQuantityKg: 500,
      userLocation: bhopalOrigin,
      userDispatchTime: "2026-11-28T06:00:00",
      targetMandi: winnerMandi,
      targetMandiDistanceKm: results[0].distanceKm,
      userSoloCost: results[0].transportCost,
      farmers: farmersData as Farmer[],
    });

    expect(pooling.eligible).toBe(true);
    expect(pooling.participants.length).toBeGreaterThanOrEqual(3); // User + >=2 farmers
    expect(pooling.rejected.length).toBeGreaterThanOrEqual(2);
    expect(pooling.userSavings).toBeGreaterThan(0);
  });
});
