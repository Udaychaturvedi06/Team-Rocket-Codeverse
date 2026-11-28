import { VEHICLE_CLASSES } from "./config";
import type { LatLng, VehicleClass } from "./types";

const EARTH_RADIUS_KM = 6371;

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
 * Selects the smallest configured vehicle class that fits `quantityKg`.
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

/**
 * Computes solo transport cost:
 * soloCost = (distanceKm * ratePerKm) + fixedLoadingCharge
 */
export function calculateSoloTransport(
  distanceKm: number,
  quantityKg: number
): { vehicleClass: VehicleClass; cost: number } {
  const vehicleClass = selectVehicleClass(quantityKg);
  const safeDistance = Math.max(0, distanceKm);
  const cost = Math.round(
    safeDistance * vehicleClass.ratePerKm + vehicleClass.fixedLoadingCharge
  );

  return { vehicleClass, cost };
}
