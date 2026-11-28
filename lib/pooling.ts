import { CROP_CONFIG, POOLING_CONFIG, ROUTING_CONFIG, VEHICLE_CLASSES } from "./config";
import {
  calculateSoloTransport,
  haversineKm,
  selectVehicleCombination,
} from "./transport";
import type {
  Farmer,
  LatLng,
  MandiInfo,
  PoolingParticipant,
  PoolingResult,
  RejectedFarmer,
} from "./types";

export interface SimulatePoolingInput {
  userCrop: string;
  userQuantityKg: number;
  userLocation: LatLng;
  userDispatchTime: string;
  targetMandi: MandiInfo;
  targetMandiDistanceKm: number;
  userSoloCost: number;
  farmers: Farmer[];
}

const USER_DISPATCH_FLEX_HOURS = 3;
const IST_OFFSET = "+05:30";

/** Returns `YYYY-MM-DD` in IST (+05:30) for a given epoch timestamp. */
export function getIstDateString(ms: number = Date.now()): string {
  return new Date(ms + 330 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Timezone-safe timestamp parser:
 * - Full ISO strings with `Z` or `±HH:MM` parse directly.
 * - Naive local strings (`YYYY-MM-DDTHH:mm[:ss]`) are anchored to IST (`+05:30`)
 *   so Vercel (UTC) and local Windows/Mac machines compute identical overlaps.
 * - Bare `HH:mm` strings anchor to `referenceDateIst` (or current IST date).
 */
export function parseDispatchMs(value: string, referenceDateIst?: string): number {
  const trimmed = value.trim();
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    const timePart = trimmed.length === 5 ? `${trimmed}:00` : trimmed;
    const datePart = referenceDateIst ?? getIstDateString();
    const ms = Date.parse(`${datePart}T${timePart}${IST_OFFSET}`);
    return Number.isNaN(ms) ? Date.now() : ms;
  }

  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(trimmed);
  const normalized = hasTimezone
    ? trimmed
    : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)
      ? `${trimmed}:00${IST_OFFSET}`
      : `${trimmed}${IST_OFFSET}`;

  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? Date.now() : ms;
}

/**
 * Re-anchors a sample farmer's dispatch window to the user's IST calendar date
 * (and checks the previous IST day in case a midnight-crossing window started
 * the night before), preserving time-of-day and window duration.
 */
function getAnchoredOverlapHours(
  userStartMs: number,
  userEndMs: number,
  farmerWindowStart: string,
  farmerWindowEnd: string
): number {
  const origStartMs = parseDispatchMs(farmerWindowStart);
  const origEndMs = parseDispatchMs(farmerWindowEnd);
  const durationMs = Math.max(0, origEndMs - origStartMs);
  const startTimeIst = new Date(origStartMs + 330 * 60 * 1000)
    .toISOString()
    .slice(11, 19);

  const userDateIst = getIstDateString(userStartMs);
  const prevDateIst = getIstDateString(userStartMs - 24 * 60 * 60 * 1000);

  let bestOverlap = 0;
  for (const dateStr of [userDateIst, prevDateIst]) {
    const anchoredStart = Date.parse(`${dateStr}T${startTimeIst}${IST_OFFSET}`);
    if (!Number.isNaN(anchoredStart)) {
      const overlap = getOverlapHours(
        userStartMs,
        userEndMs,
        anchoredStart,
        anchoredStart + durationMs
      );
      if (overlap > bestOverlap) bestOverlap = overlap;
    }
  }
  return bestOverlap;
}

function getOverlapHours(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): number {
  const overlapStart = Math.max(startA, startB);
  const overlapEnd = Math.min(endA, endB);
  return Math.max(0, (overlapEnd - overlapStart) / (1000 * 60 * 60));
}

function estimateDetourKm(
  userLocation: LatLng,
  farmerLocation: LatLng,
  mandiLocation: LatLng
): number {
  const direct = haversineKm(userLocation, mandiLocation);
  const viaFarmer =
    haversineKm(userLocation, farmerLocation) +
    haversineKm(farmerLocation, mandiLocation);
  const rawDetour = Math.max(0, viaFarmer - direct);
  return Number((rawDetour * ROUTING_CONFIG.circuityFactor).toFixed(1));
}

/**
 * Evaluates nearby farmers for shared transport pooling.
 * A farmer is accepted ONLY if all 4 rules pass:
 * 1. Same crop handling group
 * 2. Dispatch window overlaps by >= 2 hours
 * 3. Pickup detour <= maxDetourKm
 * 4. Combined load fits within max vehicle capacity
 */
export function simulatePooling({
  userCrop,
  userQuantityKg,
  userLocation,
  userDispatchTime,
  targetMandi,
  targetMandiDistanceKm,
  userSoloCost,
  farmers,
}: SimulatePoolingInput): PoolingResult {
  const userCropConfig = CROP_CONFIG[userCrop] ?? CROP_CONFIG.Tomato;
  const userStartMs = parseDispatchMs(userDispatchTime);
  const userEndMs = userStartMs + USER_DISPATCH_FLEX_HOURS * 60 * 60 * 1000;

  const maxVehicleCapacity = Math.max(
    ...VEHICLE_CLASSES.map((v) => v.maxCapacityKg)
  );

  let runningLoadKg = userQuantityKg;
  let totalDetourKm = 0;

  const accepted: Array<{
    farmer: Farmer;
    detourKm: number;
    soloCostEstimate: number;
  }> = [];
  const rejected: RejectedFarmer[] = [];

  for (const farmer of farmers) {
    // 1. Crop handling group check
    const farmerCropConfig = CROP_CONFIG[farmer.crop];
    if (
      !farmerCropConfig ||
      farmerCropConfig.handlingGroup !== userCropConfig.handlingGroup
    ) {
      rejected.push({
        farmerId: farmer.id,
        name: farmer.name,
        village: farmer.village,
        crop: farmer.crop,
        quantityKg: farmer.quantityKg,
        reason: `Incompatible crop handling group (${farmer.crop} vs ${userCrop})`,
      });
      continue;
    }

    // 2. Dispatch window overlap >= 2 hours (re-anchored to user's IST date)
    const overlapHours = getAnchoredOverlapHours(
      userStartMs,
      userEndMs,
      farmer.dispatchWindowStart,
      farmer.dispatchWindowEnd
    );

    if (overlapHours < POOLING_CONFIG.minOverlapHours) {
      rejected.push({
        farmerId: farmer.id,
        name: farmer.name,
        village: farmer.village,
        crop: farmer.crop,
        quantityKg: farmer.quantityKg,
        reason: `Dispatch window does not overlap by ${POOLING_CONFIG.minOverlapHours}+ hours`,
      });
      continue;
    }

    // 3. Route detour <= maxDetourKm
    const detourKm = estimateDetourKm(userLocation, farmer.location, {
      lat: targetMandi.lat,
      lng: targetMandi.lng,
    });

    if (detourKm > POOLING_CONFIG.maxDetourKm) {
      rejected.push({
        farmerId: farmer.id,
        name: farmer.name,
        village: farmer.village,
        crop: farmer.crop,
        quantityKg: farmer.quantityKg,
        reason: `Pickup detour exceeds ${POOLING_CONFIG.maxDetourKm} km limit (${detourKm} km)`,
      });
      continue;
    }

    // 4. Capacity check
    if (runningLoadKg + farmer.quantityKg > maxVehicleCapacity) {
      rejected.push({
        farmerId: farmer.id,
        name: farmer.name,
        village: farmer.village,
        crop: farmer.crop,
        quantityKg: farmer.quantityKg,
        reason: `Vehicle capacity exceeded (${runningLoadKg + farmer.quantityKg} kg > ${maxVehicleCapacity} kg max)`,
      });
      continue;
    }

    const farmerDirectKm =
      haversineKm(farmer.location, {
        lat: targetMandi.lat,
        lng: targetMandi.lng,
      }) * ROUTING_CONFIG.circuityFactor;
    const { cost: soloCostEstimate } = calculateSoloTransport(
      farmerDirectKm,
      farmer.quantityKg
    );

    runningLoadKg += farmer.quantityKg;
    totalDetourKm += detourKm;
    accepted.push({ farmer, detourKm, soloCostEstimate });
  }

  const effectiveDistanceKm = targetMandiDistanceKm + totalDetourKm;
  const combo = selectVehicleCombination(runningLoadKg, effectiveDistanceKm);
  const totalSharedCost = combo.totalCost;

  const userAllocatedCost = Math.round(
    (userQuantityKg / runningLoadKg) * totalSharedCost
  );

  const participants: PoolingParticipant[] = [
    {
      farmerId: "user",
      name: "You (Farmer)",
      village: "Your Farm",
      crop: userCrop,
      quantityKg: userQuantityKg,
      detourKm: 0,
      allocatedCost: userAllocatedCost,
      soloCostEstimate: userSoloCost,
      savings: userSoloCost - userAllocatedCost,
    },
    ...accepted.map(({ farmer, detourKm, soloCostEstimate }) => {
      const allocatedCost = Math.round(
        (farmer.quantityKg / runningLoadKg) * totalSharedCost
      );
      return {
        farmerId: farmer.id,
        name: farmer.name,
        village: farmer.village,
        crop: farmer.crop,
        quantityKg: farmer.quantityKg,
        detourKm,
        allocatedCost,
        soloCostEstimate,
        savings: soloCostEstimate - allocatedCost,
      };
    }),
  ];

  const utilizationPct = Math.min(
    100,
    Math.round((runningLoadKg / combo.totalCapacityKg) * 100)
  );

  return {
    eligible: accepted.length > 0,
    targetMandiName: targetMandi.name,
    vehicleClass: combo.labels.join(" + "),
    vehicleList: combo.labels,
    vehicleCapacityKg: combo.totalCapacityKg,
    totalLoadKg: runningLoadKg,
    utilizationPct,
    totalSharedCost,
    userSoloCost,
    userPooledCost: userAllocatedCost,
    userSavings: userSoloCost - userAllocatedCost,
    participants,
    rejected,
  };
}
