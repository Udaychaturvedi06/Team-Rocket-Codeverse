import { CROP_CONFIG, type CropParams } from "./config";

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
  tempC: number,
  overrideParams?: Partial<Pick<CropParams, "baselineLoss" | "k" | "q10" | "tRefC">>
): SpoilageBreakdown {
  const base = CROP_CONFIG[crop] ?? CROP_CONFIG.Tomato;
  const baselineLoss = overrideParams?.baselineLoss ?? base.baselineLoss;
  const k = overrideParams?.k ?? base.k;
  const q10 = overrideParams?.q10 ?? base.q10;
  const tRefC = overrideParams?.tRefC ?? base.tRefC;
  const safeHours = Math.max(0, travelHours);

  const baselineLossFraction = baselineLoss;
  const rateAtTemp = k * Math.pow(q10, (tempC - tRefC) / 10);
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
