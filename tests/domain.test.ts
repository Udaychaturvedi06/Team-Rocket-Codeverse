import { describe, expect, it } from "vitest";
import { calculateSpoilage, kgToQuintals } from "@/lib/spoilage";
import {
  calculateSoloTransport,
  selectVehicleClass,
  selectVehicleCombination,
} from "@/lib/transport";
import { rankMandis, type MandiCandidateInput } from "@/lib/ranking";
import { getIstDateString, parseDispatchMs, simulatePooling } from "@/lib/pooling";
import farmersData from "@/data/farmers.json";
import { getCachedMandiPrices } from "@/lib/mandi/cache";
import { SUPPORTED_CROPS } from "@/lib/types";
import type { Farmer, MandiInfo } from "@/lib/types";

describe("Unit Conversion & Spoilage Model", () => {
  it("converts kg to quintals accurately", () => {
    expect(kgToQuintals(500)).toBe(5);
    expect(kgToQuintals(1250)).toBe(12.5);
  });

  it("includes NABCONS 11.62% baseline loss for Tomato at 0h", () => {
    const res = calculateSpoilage("Tomato", 0, 20);
    expect(res.baselineLossFraction).toBeCloseTo(0.1162, 4);
    expect(res.journeyLossFraction).toBe(0);
    expect(res.totalLossFraction).toBeCloseTo(0.1162, 4);
  });

  it("increases journey spoilage exponentially with +10°C (Q10=2.0)", () => {
    const cool = calculateSpoilage("Tomato", 4, 20);
    const hot = calculateSpoilage("Tomato", 4, 30);
    expect(hot.journeyLossFraction).toBeGreaterThan(cool.journeyLossFraction);
    expect(hot.totalLossFraction).toBeGreaterThan(cool.totalLossFraction);
  });

  it("clamps total loss fraction at 0.95", () => {
    const extreme = calculateSpoilage("Tomato", 200, 50);
    expect(extreme.totalLossFraction).toBe(0.95);
  });
});

describe("Transport Cost Model", () => {
  it("selects smallest vehicle class that fits the load", () => {
    expect(selectVehicleClass(500).id).toBe("mini_pickup");
    expect(selectVehicleClass(1000).id).toBe("mini_pickup");
    expect(selectVehicleClass(1500).id).toBe("tempo");
    expect(selectVehicleClass(3200).id).toBe("truck");
  });

  it("computes solo transport cost as distance * rate + fixedLoadingCharge", () => {
    // 50 km in Mini Pickup (₹18/km + ₹350) = ₹1250
    const { cost, vehicleClass } = calculateSoloTransport(50, 500);
    expect(vehicleClass.id).toBe("mini_pickup");
    expect(cost).toBe(1250);
  });

  it("selects cheapest multi-vehicle combinations for 800, 1000, 2600, 5000, and 6000 kg", () => {
    const d = 40;
    const c800 = selectVehicleCombination(800, d);
    expect(c800.labels).toEqual(["1x Mini Pickup (1,000 kg)"]);
    expect(c800.totalCapacityKg).toBe(1000);

    const c1000 = selectVehicleCombination(1000, d);
    expect(c1000.labels).toEqual(["1x Mini Pickup (1,000 kg)"]);

    // 2600 kg at 40 km: 1x Medium Truck (38*40+1000=2520) beats 1x Tempo + 1x Mini (44*40+950=2710)
    const c2600 = selectVehicleCombination(2600, d);
    expect(c2600.labels).toEqual(["1x Medium Truck (5,000 kg)"]);
    expect(c2600.totalCost).toBe(2520);

    const c5000 = selectVehicleCombination(5000, d);
    expect(c5000.labels).toEqual(["1x Medium Truck (5,000 kg)"]);
    expect(c5000.totalCost).toBe(2520);

    // 6000 kg at 40 km: 1x Truck + 1x Mini Pickup = (38+18)*40 + 1350 = 3590
    const c6000 = selectVehicleCombination(6000, d);
    expect(c6000.labels).toEqual([
      "1x Medium Truck (5,000 kg)",
      "1x Mini Pickup (1,000 kg)",
    ]);
    expect(c6000.totalCapacityKg).toBe(6000);
    expect(c6000.totalCost).toBe(3590);
  });
});

describe("Crop Baselines & Timezone Safety", () => {
  it("provides distinct NABCONS baselines and snapshot prices for Tomato, Onion, and Potato", () => {
    const t = calculateSpoilage("Tomato", 0, 20);
    const o = calculateSpoilage("Onion", 0, 20);
    const p = calculateSpoilage("Potato", 0, 20);

    expect(t.baselineLossFraction).toBeCloseTo(0.1162, 4);
    expect(o.baselineLossFraction).toBeCloseTo(0.0605, 4);
    expect(p.baselineLossFraction).toBeCloseTo(0.0651, 4);

    for (const crop of SUPPORTED_CROPS) {
      const snap = getCachedMandiPrices(crop);
      expect(Object.keys(snap.pricesByMandi).length).toBeGreaterThanOrEqual(4);
    }
  });

  it("supports Green Chilli and Wheat end-to-end across spoilage, ranking, and pooling", () => {
    const mandiA: MandiInfo = {
      id: "bhopal-karond",
      name: "Bhopal (Karond Mandi)",
      district: "Bhopal",
      state: "Madhya Pradesh",
      lat: 23.2905,
      lng: 77.4036,
      agmarknetMarket: "Bhopal",
    };
    const mandiB: MandiInfo = {
      id: "sehore-mandi",
      name: "Sehore Mandi",
      district: "Sehore",
      state: "Madhya Pradesh",
      lat: 23.2032,
      lng: 77.0844,
      agmarknetMarket: "Sehore",
    };

    const chilliSpoil = calculateSpoilage("Green Chilli", 4, 35);
    const wheatSpoil = calculateSpoilage("Wheat", 4, 35);
    expect(chilliSpoil.journeyLossFraction).toBeGreaterThan(
      wheatSpoil.journeyLossFraction
    );

    const wheatRank = rankMandis({
      crop: "Wheat",
      quantityKg: 6000,
      candidates: [
        {
          mandi: mandiA,
          distanceKm: 10,
          travelHours: 0.25,
          routingSource: "haversine_fallback",
          tempC: 30,
          modalPricePerQuintal: 2425,
        },
        {
          mandi: mandiB,
          distanceKm: 40,
          travelHours: 0.9,
          routingSource: "haversine_fallback",
          tempC: 30,
          modalPricePerQuintal: 2510,
        },
      ],
    });
    expect(wheatRank.results[0].vehicleList).toEqual([
      "1x Medium Truck (5,000 kg)",
      "1x Mini Pickup (1,000 kg)",
    ]);

    const wheatPool = simulatePooling({
      userCrop: "Wheat",
      userQuantityKg: 1000,
      userLocation: { lat: 23.2599, lng: 77.4126 },
      userDispatchTime: "2026-11-28T06:00",
      targetMandi: mandiB,
      targetMandiDistanceKm: 40,
      userSoloCost: 1070,
      farmers: [
        {
          id: "w-1",
          name: "Harish",
          village: "Phanda",
          crop: "Wheat",
          quantityKg: 800,
          location: { lat: 23.235, lng: 77.245 },
          dispatchWindowStart: "2026-11-28T05:30:00",
          dispatchWindowEnd: "2026-11-28T09:00:00",
        },
      ],
    });
    expect(wheatPool.eligible).toBe(true);
    expect(wheatPool.userSavings).toBeGreaterThan(0);
  });

  it("parses naive local, HH:mm, and UTC timestamps consistently in IST", () => {
    const naive = parseDispatchMs("2026-11-28T06:00");
    const withSec = parseDispatchMs("2026-11-28T06:00:00");
    const istExplicit = parseDispatchMs("2026-11-28T06:00:00+05:30");
    const hhmmAnchored = parseDispatchMs("06:00", "2026-11-28");
    const hhmmToday = parseDispatchMs("06:00");
    const todayIstExplicit = parseDispatchMs(`${getIstDateString()}T06:00:00+05:30`);
    const utcEquivalent = parseDispatchMs("2026-11-28T00:30:00.000Z");

    expect(naive).toBe(istExplicit);
    expect(withSec).toBe(istExplicit);
    expect(hhmmAnchored).toBe(istExplicit);
    expect(hhmmToday).toBe(todayIstExplicit);
    expect(utcEquivalent).toBe(istExplicit);
  });

  it("re-anchors sample farmer windows to 2026-12-15 with identical Bhopal/Tomato/500kg savings", () => {
    const targetMandi: MandiInfo = {
      id: "sehore",
      name: "Sehore Mandi",
      district: "Sehore",
      state: "Madhya Pradesh",
      lat: 23.203,
      lng: 77.0844,
      agmarknetMarket: "Sehore",
    };
    const baseInput = {
      userCrop: "Tomato",
      userQuantityKg: 500,
      userLocation: { lat: 23.2599, lng: 77.4126 },
      targetMandi,
      targetMandiDistanceKm: 36.4,
      userSoloCost: 1149,
      farmers: farmersData as Farmer[],
    };

    const nov28 = simulatePooling({ ...baseInput, userDispatchTime: "2026-11-28T06:00" });
    const dec15 = simulatePooling({ ...baseInput, userDispatchTime: "2026-12-15T06:00" });

    expect(nov28.eligible).toBe(true);
    expect(nov28.userSoloCost).toBe(1149);
    expect(nov28.userSavings).toBeGreaterThan(0);

    expect(dec15.eligible).toBe(true);
    expect(dec15.userSoloCost).toBe(nov28.userSoloCost);
    expect(dec15.userPooledCost).toBe(nov28.userPooledCost);
    expect(dec15.userSavings).toBe(nov28.userSavings);
    expect(dec15.participants.map((p) => p.farmerId)).toEqual(
      nov28.participants.map((p) => p.farmerId)
    );
  });

  it("rejects non-overlapping time-of-day farmer and accepts midnight-crossing window", () => {
    const customFarmers: Farmer[] = [
      {
        id: "f-late",
        name: "Late Farmer",
        village: "Sehore",
        crop: "Tomato",
        quantityKg: 400,
        location: { lat: 23.2, lng: 77.1 },
        dispatchWindowStart: "2026-11-28T14:00",
        dispatchWindowEnd: "2026-11-28T18:00",
      },
      {
        id: "f-midnight",
        name: "Night Owl",
        village: "Sehore",
        crop: "Tomato",
        quantityKg: 400,
        location: { lat: 23.2, lng: 77.1 },
        dispatchWindowStart: "2026-11-28T22:30",
        dispatchWindowEnd: "2026-11-29T02:30",
      },
    ];

    const targetMandi: MandiInfo = {
      id: "sehore",
      name: "Sehore Mandi",
      district: "Sehore",
      state: "Madhya Pradesh",
      lat: 23.203,
      lng: 77.0844,
      agmarknetMarket: "Sehore",
    };
    const nightRes = simulatePooling({
      userCrop: "Tomato",
      userQuantityKg: 500,
      userLocation: { lat: 23.2599, lng: 77.4126 },
      userDispatchTime: "2026-12-20T23:00",
      targetMandi,
      targetMandiDistanceKm: 36.4,
      userSoloCost: 1149,
      farmers: customFarmers,
    });

    expect(nightRes.participants.some((p) => p.farmerId === "f-midnight")).toBe(true);
    const rejectedLate = nightRes.rejected.find((r) => r.farmerId === "f-late");
    expect(rejectedLate).toBeDefined();
    expect(rejectedLate?.reason).toContain("overlap");
  });
});

describe("Net Earnings Ranking & Heatwave Re-ranking", () => {
  const mandis: MandiInfo[] = [
    {
      id: "near",
      name: "Nearest Mandi",
      district: "Sehore",
      state: "Madhya Pradesh",
      lat: 23.2,
      lng: 77.1,
      agmarknetMarket: "Sehore",
    },
    {
      id: "mid",
      name: "Mid Mandi",
      district: "Bhopal",
      state: "Madhya Pradesh",
      lat: 23.29,
      lng: 77.4,
      agmarknetMarket: "Bhopal",
    },
    {
      id: "far",
      name: "Far High-Price Mandi",
      district: "Indore",
      state: "Madhya Pradesh",
      lat: 22.68,
      lng: 75.85,
      agmarknetMarket: "Indore",
    },
  ];

  const makeCandidates = (tempOffsetC: number): MandiCandidateInput[] => [
    {
      mandi: mandis[0],
      distanceKm: 12,
      travelHours: 0.35,
      routingSource: "haversine_fallback",
      tempC: 30 + tempOffsetC,
      modalPricePerQuintal: 2200,
    },
    {
      mandi: mandis[1],
      distanceKm: 40,
      travelHours: 1.1,
      routingSource: "haversine_fallback",
      tempC: 30 + tempOffsetC,
      modalPricePerQuintal: 2650,
    },
    {
      mandi: mandis[2],
      distanceKm: 155,
      travelHours: 4.1,
      routingSource: "haversine_fallback",
      tempC: 31 + tempOffsetC,
      modalPricePerQuintal: 2950,
    },
  ];

  it("ranks Mid Mandi #1 over Nearest and Far High-Price Mandi, with accurate waterfall", () => {
    const { results, winner } = rankMandis({
      crop: "Tomato",
      quantityKg: 500,
      candidates: makeCandidates(0),
    });

    expect(results[0].mandiId).toBe("mid");
    expect(results[0].rank).toBe(1);
    expect(winner.mandiName).toBe("Mid Mandi");
    expect(winner.extraVsNearest).toBeGreaterThan(0);

    // Waterfall arithmetic check: gross - loss - transport === netEarnings
    for (const r of results) {
      expect(r.grossValue - r.lossValue - r.transportCost).toBe(r.netEarnings);
      expect(r.waterfall).toHaveLength(4);
    }
  });

  it("reduces net earnings and can shift winner when +5°C to +10°C hotter", () => {
    const normal = rankMandis({
      crop: "Tomato",
      quantityKg: 500,
      candidates: makeCandidates(0),
    });
    const heatwave = rankMandis({
      crop: "Tomato",
      quantityKg: 500,
      candidates: makeCandidates(10),
    });

    const normalMid = normal.results.find((r) => r.mandiId === "mid")!;
    const hotMid = heatwave.results.find((r) => r.mandiId === "mid")!;
    expect(hotMid.netEarnings).toBeLessThan(normalMid.netEarnings);
  });
});

describe("Transport Pooling Simulator", () => {
  const targetMandi: MandiInfo = {
    id: "bhopal-karond",
    name: "Bhopal (Karond Mandi)",
    district: "Bhopal",
    state: "Madhya Pradesh",
    lat: 23.2905,
    lng: 77.4036,
    agmarknetMarket: "Bhopal",
  };

  const userLocation = { lat: 23.2032, lng: 77.0844 }; // Sehore

  const farmers: Farmer[] = [
    {
      id: "match-1",
      name: "Ramesh Patidar",
      village: "Phanda",
      crop: "Tomato",
      quantityKg: 700,
      location: { lat: 23.24, lng: 77.24 }, // directly on Sehore -> Bhopal route
      dispatchWindowStart: "2026-11-28T05:30:00",
      dispatchWindowEnd: "2026-11-28T09:00:00",
    },
    {
      id: "reject-crop",
      name: "Kavita Meena",
      village: "Kothri",
      crop: "Onion",
      quantityKg: 600,
      location: { lat: 23.23, lng: 77.2 },
      dispatchWindowStart: "2026-11-28T06:00:00",
      dispatchWindowEnd: "2026-11-28T09:00:00",
    },
    {
      id: "reject-time",
      name: "Mahesh Yadav",
      village: "Berasia",
      crop: "Tomato",
      quantityKg: 500,
      location: { lat: 23.25, lng: 77.26 },
      dispatchWindowStart: "2026-11-28T11:00:00",
      dispatchWindowEnd: "2026-11-28T14:00:00",
    },
    {
      id: "reject-detour",
      name: "Dinesh Thakur",
      village: "Nasrullaganj",
      crop: "Tomato",
      quantityKg: 500,
      location: { lat: 22.72, lng: 77.28 }, // far south, huge detour
      dispatchWindowStart: "2026-11-28T06:00:00",
      dispatchWindowEnd: "2026-11-28T09:00:00",
    },
    {
      id: "reject-capacity",
      name: "Vikram Singh",
      village: "Bilquisganj",
      crop: "Tomato",
      quantityKg: 4200, // 500 + 700 + 4200 = 5400 > 5000 max
      location: { lat: 23.22, lng: 77.22 },
      dispatchWindowStart: "2026-11-28T06:00:00",
      dispatchWindowEnd: "2026-11-28T09:00:00",
    },
  ];

  it("matches compatible farmers and gives explicit reasons for all 4 rejection rules", () => {
    const res = simulatePooling({
      userCrop: "Tomato",
      userQuantityKg: 500,
      userLocation,
      userDispatchTime: "2026-11-28T06:00:00",
      targetMandi,
      targetMandiDistanceKm: 42,
      userSoloCost: 1106,
      farmers,
    });

    expect(res.eligible).toBe(true);
    expect(res.participants).toHaveLength(2); // You + Ramesh
    expect(res.userSavings).toBeGreaterThan(0);

    expect(res.rejected).toHaveLength(4);
    const byId = Object.fromEntries(res.rejected.map((r) => [r.farmerId, r.reason]));
    expect(byId["reject-crop"]).toMatch(/handling group/i);
    expect(byId["reject-time"]).toMatch(/overlap/i);
    expect(byId["reject-detour"]).toMatch(/detour/i);
    expect(byId["reject-capacity"]).toMatch(/capacity/i);
  });
});
