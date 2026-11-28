import { VEHICLE_CLASSES } from "./config";
import type { LatLng, VehicleClass } from "./types";

const EARTH_RADIUS_KM = 6371;
const CAPACITY_UNIT_KG = 500;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Great-circle Haversine distance in kilometers.
 */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Selects the smallest single configured vehicle class that fits `quantityKg`.
 * Falls back to the largest vehicle class if load exceeds all classes.
 */
export function selectVehicleClass(quantityKg: number): VehicleClass {
  const sorted = [...VEHICLE_CLASSES].sort(
    (a, b) => a.maxCapacityKg - b.maxCapacityKg
  );
  return (
    sorted.find((v) => v.maxCapacityKg >= quantityKg) ??
    sorted[sorted.length - 1]
  );
}

export interface VehicleCombinationResult {
  vehicles: Array<{ vehicleClass: VehicleClass; count: number }>;
  labels: string[];
  totalCapacityKg: number;
  totalCost: number;
}

/**
 * Finds the cheapest combination of `VEHICLE_CLASSES` covering `quantityKg`
 * for a given `distanceKm` (including `fixedLoadingCharge` per vehicle).
 */
export function selectVehicleCombination(
  quantityKg: number,
  distanceKm: number
): VehicleCombinationResult {
  const safeDistance = Math.max(0, distanceKm);
  const safeQty = Math.max(1, quantityKg);

  // Fast path for single small loads <= smallest vehicle
  const sortedByCap = [...VEHICLE_CLASSES].sort(
    (a, b) => a.maxCapacityKg - b.maxCapacityKg
  );
  if (safeQty <= sortedByCap[0].maxCapacityKg) {
    const v = sortedByCap[0];
    const totalCost = Math.round(safeDistance * v.ratePerKm + v.fixedLoadingCharge);
    return {
      vehicles: [{ vehicleClass: v, count: 1 }],
      labels: [`1x ${v.name}`],
      totalCapacityKg: v.maxCapacityKg,
      totalCost,
    };
  }

  const maxCapUnits = Math.ceil(
    Math.max(...VEHICLE_CLASSES.map((v) => v.maxCapacityKg)) / CAPACITY_UNIT_KG
  );
  const targetUnits = Math.ceil(safeQty / CAPACITY_UNIT_KG);
  const limitUnits = targetUnits + maxCapUnits;

  const dpCost = new Array<number>(limitUnits + 1).fill(Infinity);
  const dpChoice = new Array<number>(limitUnits + 1).fill(-1);
  dpCost[0] = 0;

  const vehicleCosts = VEHICLE_CLASSES.map((v) => ({
    units: Math.ceil(v.maxCapacityKg / CAPACITY_UNIT_KG),
    cost: safeDistance * v.ratePerKm + v.fixedLoadingCharge,
  }));

  for (let u = 1; u <= limitUnits; u++) {
    for (let i = 0; i < vehicleCosts.length; i++) {
      const vc = vehicleCosts[i];
      if (u >= vc.units && dpCost[u - vc.units] !== Infinity) {
        const candidateCost = dpCost[u - vc.units] + vc.cost;
        if (candidateCost < dpCost[u]) {
          dpCost[u] = candidateCost;
          dpChoice[u] = i;
        }
      }
    }
  }

  let bestUnits = targetUnits;
  let bestCost = Infinity;
  for (let u = targetUnits; u <= limitUnits; u++) {
    if (dpCost[u] < bestCost) {
      bestCost = dpCost[u];
      bestUnits = u;
    }
  }

  const counts = new Array<number>(VEHICLE_CLASSES.length).fill(0);
  let cursor = bestUnits;
  while (cursor > 0) {
    const idx = dpChoice[cursor];
    if (idx === -1) break;
    counts[idx]++;
    cursor -= vehicleCosts[idx].units;
  }

  // Present largest vehicles first (e.g., Truck before Mini Pickup)
  const vehicles: Array<{ vehicleClass: VehicleClass; count: number }> = [];
  for (let i = VEHICLE_CLASSES.length - 1; i >= 0; i--) {
    if (counts[i] > 0) {
      vehicles.push({ vehicleClass: VEHICLE_CLASSES[i], count: counts[i] });
    }
  }

  const labels = vehicles.map(
    ({ vehicleClass, count }) => `${count}x ${vehicleClass.name}`
  );
  const totalCapacityKg = vehicles.reduce(
    (sum, { vehicleClass, count }) => sum + vehicleClass.maxCapacityKg * count,
    0
  );

  return {
    vehicles,
    labels,
    totalCapacityKg,
    totalCost: Math.round(bestCost),
  };
}

/**
 * Computes solo transport cost using the cheapest vehicle combination
 * that fits `quantityKg`.
 */
export function calculateSoloTransport(
  distanceKm: number,
  quantityKg: number
): { vehicleClass: VehicleClass; vehicleList: string[]; cost: number } {
  const combo = selectVehicleCombination(quantityKg, distanceKm);
  return {
    vehicleClass: combo.vehicles[0].vehicleClass,
    vehicleList: combo.labels,
    cost: combo.totalCost,
  };
}
