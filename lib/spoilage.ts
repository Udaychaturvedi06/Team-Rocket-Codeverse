import { CROP_CONFIG } from "./config";

export interface SpoilageBreakdown {
  baselineLossFraction: number;
  journeyLossFraction: number;
  totalLossFraction: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Single source of truth for unit conversion:
 * Agmarknet quotes wholesale prices in ₹ per quintal (100 kg).
 */
export function kgToQuintals(kg: number): number {
  return kg / 100;
}

/**
 * Computes post-harvest spoilage fraction:
 * total_loss_fraction = clamp(baseline_loss + journey_loss, 0, 0.95)
 * journey_loss = 1 - exp(-k * hours * q10^((T - T_ref) / 10))
 */
export function calculateSpoilage(
  crop: string,
  travelHours: number,
  tempC: number
): SpoilageBreakdown {
  const params = CROP_CONFIG[crop] ?? CROP_CONFIG.Tomato;
  const safeHours = Math.max(0, travelHours);

  const baselineLossFraction = params.baselineLoss;
  const rateAtTemp =
    params.k * Math.pow(params.q10, (tempC - params.tRefC) / 10);
  const journeyLossFraction = 1 - Math.exp(-rateAtTemp * safeHours);

  const totalLossFraction = clamp(
    baselineLossFraction + journeyLossFraction,
    0,
    0.95
  );

  return {
    baselineLossFraction: Number(baselineLossFraction.toFixed(4)),
    journeyLossFraction: Number(journeyLossFraction.toFixed(4)),
    totalLossFraction: Number(totalLossFraction.toFixed(4)),
  };
}
