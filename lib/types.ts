import { z } from "zod";

export const SUPPORTED_CROPS = [
  "Tomato",
  "Onion",
  "Potato",
  "Green Chilli",
  "Cauliflower",
  "Wheat",
  "Soybean",
  "Chana",
  "Mustard",
  "Maize",
] as const;

export const CropSchema = z.enum(SUPPORTED_CROPS);
export type CropName = z.infer<typeof CropSchema>;

export const LatLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
export type LatLng = z.infer<typeof LatLngSchema>;

export const CompareRequestSchema = z.object({
  crop: CropSchema,
  state: z.string().min(1),
  quantityKg: z.number().positive().max(50000),
  location: LatLngSchema,
  locationQuery: z.string().trim().optional(),
  dispatchTime: z.string().min(1),
  tempOffsetC: z.number().min(-15).max(20).optional().default(0),
});
export type CompareRequest = z.infer<typeof CompareRequestSchema>;

export const MandiInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  district: z.string(),
  state: z.string(),
  lat: z.number(),
  lng: z.number(),
  agmarknetMarket: z.string(),
});
export type MandiInfo = z.infer<typeof MandiInfoSchema>;

export const FarmerSchema = z.object({
  id: z.string(),
  name: z.string(),
  village: z.string(),
  crop: z.string(),
  quantityKg: z.number().positive(),
  location: LatLngSchema,
  dispatchWindowStart: z.string(),
  dispatchWindowEnd: z.string(),
  targetMandiId: z.string().optional(),
});
export type Farmer = z.infer<typeof FarmerSchema>;

export const VehicleClassSchema = z.object({
  id: z.string(),
  name: z.string(),
  maxCapacityKg: z.number().positive(),
  ratePerKm: z.number().nonnegative(),
  fixedLoadingCharge: z.number().nonnegative(),
});
export type VehicleClass = z.infer<typeof VehicleClassSchema>;

export const WaterfallStepSchema = z.object({
  label: z.string(),
  amount: z.number(),
  type: z.enum(["positive", "negative", "total"]),
});
export type WaterfallStep = z.infer<typeof WaterfallStepSchema>;

export const MandiResultSchema = z.object({
  mandiId: z.string(),
  mandiName: z.string(),
  district: z.string(),
  lat: z.number(),
  lng: z.number(),
  distanceKm: z.number().nonnegative(),
  travelHours: z.number().nonnegative(),
  routingSource: z.enum(["osrm", "haversine_fallback"]),
  tempC: z.number(),
  modalPricePerQuintal: z.number().nonnegative(),
  quantityQuintals: z.number().nonnegative(),
  grossValue: z.number(),
  baselineLossFraction: z.number().min(0).max(1),
  journeyLossFraction: z.number().min(0).max(1),
  totalLossFraction: z.number().min(0).max(1),
  lossValue: z.number(),
  expectedSaleValue: z.number(),
  transportCost: z.number(),
  vehicleClass: z.string(),
  vehicleList: z.array(z.string()).optional(),
  netEarnings: z.number(),
  rank: z.number().int().positive(),
  waterfall: z.array(WaterfallStepSchema),
});
export type MandiResult = z.infer<typeof MandiResultSchema>;

export const PoolingParticipantSchema = z.object({
  farmerId: z.string(),
  name: z.string(),
  village: z.string(),
  crop: z.string(),
  quantityKg: z.number().positive(),
  detourKm: z.number().nonnegative(),
  allocatedCost: z.number().nonnegative(),
  soloCostEstimate: z.number().nonnegative(),
  savings: z.number(),
});
export type PoolingParticipant = z.infer<typeof PoolingParticipantSchema>;

export const RejectedFarmerSchema = z.object({
  farmerId: z.string(),
  name: z.string(),
  village: z.string(),
  crop: z.string(),
  quantityKg: z.number().positive(),
  reason: z.string(),
});
export type RejectedFarmer = z.infer<typeof RejectedFarmerSchema>;

export const PoolingResultSchema = z.object({
  eligible: z.boolean(),
  targetMandiName: z.string(),
  vehicleClass: z.string(),
  vehicleList: z.array(z.string()).optional(),
  vehicleCapacityKg: z.number().positive(),
  totalLoadKg: z.number().nonnegative(),
  utilizationPct: z.number().min(0).max(100),
  totalSharedCost: z.number().nonnegative(),
  userSoloCost: z.number().nonnegative(),
  userPooledCost: z.number().nonnegative(),
  userSavings: z.number(),
  participants: z.array(PoolingParticipantSchema),
  rejected: z.array(RejectedFarmerSchema),
});
export type PoolingResult = z.infer<typeof PoolingResultSchema>;

export const CompareMetaSchema = z.object({
  priceSource: z.enum(["live", "cache"]),
  priceDate: z.string(),
  weatherSource: z.enum(["live", "fallback"]),
  fetchedAt: z.string(),
  resolvedOrigin: LatLngSchema.optional(),
  resolvedLocationName: z.string().optional(),
});
export type CompareMeta = z.infer<typeof CompareMetaSchema>;

export const CompareWinnerSchema = z.object({
  mandiName: z.string(),
  extraVsNearest: z.number(),
  explanation: z.string(),
});
export type CompareWinner = z.infer<typeof CompareWinnerSchema>;

export const CompareResponseSchema = z.object({
  meta: CompareMetaSchema,
  results: z.array(MandiResultSchema),
  winner: CompareWinnerSchema,
  pooling: PoolingResultSchema,
  assumptions: z.array(z.string()),
});
export type CompareResponse = z.infer<typeof CompareResponseSchema>;
