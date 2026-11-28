import { describe, expect, it } from "vitest";
import { rankCrops } from "@/lib/cropRanking";

describe("CropAdvisor Pre-Harvest Recommender", () => {
  it("orders low < avg < high profit scenarios for every recommended crop", () => {
    const res = rankCrops({
      season: "Rabi",
      landAreaHa: 2,
      irrigation: "Irrigated",
      avgDistanceKm: 40,
      avgTempC: 28,
      exploreAll: false,
    });

    expect(res.recommendations.length).toBeGreaterThan(0);

    for (const rec of res.recommendations) {
      expect(rec.scenarios.low.netPerHa).toBeLessThan(rec.scenarios.avg.netPerHa);
      expect(rec.scenarios.avg.netPerHa).toBeLessThan(rec.scenarios.high.netPerHa);
      expect(rec.scenarios.avg.farmProfit).toBe(
        Math.round(rec.scenarios.avg.netPerHa * 2)
      );
    }

    // Verify descending rank order by AVG netPerHa
    for (let i = 1; i < res.recommendations.length; i++) {
      expect(res.recommendations[i - 1].scenarios.avg.netPerHa).toBeGreaterThanOrEqual(
        res.recommendations[i].scenarios.avg.netPerHa
      );
    }
  });

  it("applies both spoilage and transport cost deductions", () => {
    const nearCool = rankCrops({
      season: "Rabi",
      landAreaHa: 1,
      irrigation: "Irrigated",
      avgDistanceKm: 10,
      avgTempC: 20,
      exploreAll: false,
    });

    const farHot = rankCrops({
      season: "Rabi",
      landAreaHa: 1,
      irrigation: "Irrigated",
      avgDistanceKm: 120,
      avgTempC: 36,
      exploreAll: false,
    });

    const tomatoNear = nearCool.recommendations.find((r) => r.crop.id === "tomato")!;
    const tomatoFar = farHot.recommendations.find((r) => r.crop.id === "tomato")!;

    expect(tomatoFar.spoilageLossPct).toBeGreaterThan(tomatoNear.spoilageLossPct);
    expect(tomatoFar.transportCostPerHa).toBeGreaterThan(
      tomatoNear.transportCostPerHa
    );
    expect(tomatoFar.scenarios.avg.netPerHa).toBeLessThan(
      tomatoNear.scenarios.avg.netPerHa
    );
  });

  it("filters crops by season and irrigation unless exploreAll is true", () => {
    const kharifRainfed = rankCrops({
      season: "Kharif",
      landAreaHa: 1,
      irrigation: "Rainfed",
      avgDistanceKm: 30,
      avgTempC: 30,
      exploreAll: false,
    });

    const ids = kharifRainfed.recommendations.map((r) => r.crop.id);
    expect(ids).toContain("soybean");
    expect(ids).toContain("maize");
    expect(ids).not.toContain("wheat"); // Rabi + Irrigated only

    const all = rankCrops({
      season: "Kharif",
      landAreaHa: 1,
      irrigation: "Rainfed",
      avgDistanceKm: 30,
      avgTempC: 30,
      exploreAll: true,
    });

    expect(all.recommendations).toHaveLength(8);
  });
});
