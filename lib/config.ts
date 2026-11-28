import type { VehicleClass } from "./types";

export interface CropParams {
  /** Exact commodity string expected by data.gov.in Agmarknet API */
  agmarknetCommodity: string;
  /** Modelled baseline post-harvest loss fraction (farm + market handling) */
  baselineLoss: number;
  /** Modelled hourly spoilage rate constant at reference temperature T_ref */
  k: number;
  /** Q10 temperature coefficient (spoilage rate multiplier per +10°C) */
  q10: number;
  /** Reference temperature in Celsius */
  tRefC: number;
  /** Handling compatibility group for transport pooling */
  handlingGroup: "perishable_veg" | "semi_perishable" | "dry_grain";
  /** Human-readable citation or assumption label */
  sourceLabel: string;
}

/**
 * All biological & economic parameters are explicitly labelled as modelled
 * assumptions or cited baselines.
 */
export const CROP_CONFIG: Record<string, CropParams> = {
  Tomato: {
    agmarknetCommodity: "Tomato",
    baselineLoss: 0.1162, // NABCONS 2022: 8.37% farm + 3.25% market loss
    k: 0.045, // Modelled assumption for open-crate ambient transit
    q10: 2.5, // Modelled Q10 biological respiration assumption
    tRefC: 20,
    handlingGroup: "perishable_veg",
    sourceLabel: "NABCONS 2022 (11.62% baseline) + Q10=2.5 transit decay assumption",
  },
  "Green Chilli": {
    agmarknetCommodity: "Green Chilli",
    baselineLoss: 0.095, // NABCONS category baseline for fresh chilli
    k: 0.032,
    q10: 2.2,
    tRefC: 20,
    handlingGroup: "perishable_veg",
    sourceLabel: "NABCONS 2022 vegetable baseline (9.50%) + Q10=2.2 transit decay assumption",
  },
  Cauliflower: {
    agmarknetCommodity: "Cauliflower",
    baselineLoss: 0.105, // NABCONS category baseline for cole crops
    k: 0.038,
    q10: 2.3,
    tRefC: 20,
    handlingGroup: "perishable_veg",
    sourceLabel: "NABCONS 2022 vegetable baseline (10.50%) + Q10=2.3 transit decay assumption",
  },
  Onion: {
    agmarknetCommodity: "Onion",
    baselineLoss: 0.0605, // NABCONS 2022 Onion post-harvest loss baseline
    k: 0.008,
    q10: 1.6,
    tRefC: 20,
    handlingGroup: "semi_perishable",
    sourceLabel: "NABCONS 2022 (6.05% baseline) + Q10=1.6 transit decay assumption",
  },
  Potato: {
    agmarknetCommodity: "Potato",
    baselineLoss: 0.0651, // NABCONS 2022 Potato post-harvest loss baseline
    k: 0.006,
    q10: 1.5,
    tRefC: 20,
    handlingGroup: "semi_perishable",
    sourceLabel: "NABCONS 2022 (6.51% baseline) + Q10=1.5 transit decay assumption",
  },
  Wheat: {
    agmarknetCommodity: "Wheat",
    baselineLoss: 0.0417, // NABCONS 2022 Wheat post-harvest loss baseline
    k: 0.0008,
    q10: 1.2,
    tRefC: 20,
    handlingGroup: "dry_grain",
    sourceLabel: "NABCONS 2022 (4.17% baseline) + low dry-grain transit decay assumption",
  },
  Soybean: {
    agmarknetCommodity: "Soyabean",
    baselineLoss: 0.0758, // NABCONS 2022 Soybean post-harvest loss baseline
    k: 0.0012,
    q10: 1.25,
    tRefC: 20,
    handlingGroup: "dry_grain",
    sourceLabel: "NABCONS 2022 (7.58% baseline) + low oilseed transit decay assumption",
  },
  Chana: {
    agmarknetCommodity: "Bengal Gram(Gram)(Whole)",
    baselineLoss: 0.0636, // NABCONS 2022 Chickpea post-harvest loss baseline
    k: 0.001,
    q10: 1.2,
    tRefC: 20,
    handlingGroup: "dry_grain",
    sourceLabel: "NABCONS 2022 (6.36% baseline) + low pulse transit decay assumption",
  },
  Mustard: {
    agmarknetCommodity: "Mustard",
    baselineLoss: 0.0538, // NABCONS 2022 Mustard post-harvest loss baseline
    k: 0.001,
    q10: 1.2,
    tRefC: 20,
    handlingGroup: "dry_grain",
    sourceLabel: "NABCONS 2022 (5.38% baseline) + low oilseed transit decay assumption",
  },
  Maize: {
    agmarknetCommodity: "Maize",
    baselineLoss: 0.0465, // NABCONS 2022 Maize post-harvest loss baseline
    k: 0.0009,
    q10: 1.2,
    tRefC: 20,
    handlingGroup: "dry_grain",
    sourceLabel: "NABCONS 2022 (4.65% baseline) + low cereal transit decay assumption",
  },
};

/**
 * Vehicle classes (modelled regional MP rural transport tariffs).
 */
export const VEHICLE_CLASSES: VehicleClass[] = [
  {
    id: "mini_pickup",
    name: "Mini Pickup (1,000 kg)",
    maxCapacityKg: 1000,
    ratePerKm: 18,
    fixedLoadingCharge: 350,
  },
  {
    id: "tempo",
    name: "Tempo (2,500 kg)",
    maxCapacityKg: 2500,
    ratePerKm: 26,
    fixedLoadingCharge: 600,
  },
  {
    id: "truck",
    name: "Medium Truck (5,000 kg)",
    maxCapacityKg: 5000,
    ratePerKm: 38,
    fixedLoadingCharge: 1000,
  },
];

export const POOLING_CONFIG = {
  minOverlapHours: 2,
  maxDetourKm: 18,
} as const;

export const ROUTING_CONFIG = {
  osrmBaseUrl: "https://router.project-osrm.org",
  timeoutMs: 6000,
  /** Circuity factor applied to Haversine distance when OSRM is unavailable (assumption) */
  circuityFactor: 1.3,
  /** Average rural-to-mandi road speed in km/h for fallback duration (assumption) */
  avgSpeedKmH: 55,
} as const;

export const WEATHER_CONFIG = {
  openMeteoBaseUrl: "https://api.open-meteo.com/v1/forecast",
  timeoutMs: 6000,
  /** Fallback ambient max temperature in °C for MP when live weather fails (assumption) */
  fallbackTempC: 22,
} as const;

export const MANDI_API_CONFIG = {
  resourceId: "9ef84268-d588-465a-a308-a864a43d0070",
  baseUrl: "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070",
  timeoutMs: 8000,
} as const;

export const DEFAULT_DEMO_ORIGINS = [
  { name: "Bhopal (MP)", lat: 23.2599, lng: 77.4126 },
  { name: "Sehore (MP)", lat: 23.2032, lng: 77.0844 },
  { name: "Raisen (MP)", lat: 23.3315, lng: 77.7897 },
] as const;

export const MODEL_ASSUMPTIONS: string[] = [
  "Unit conversion: 1 quintal = 100 kg (Agmarknet quotes ₹/quintal).",
  "Tomato baseline loss (11.62%) from NABCONS 2022 (8.37% farm + 3.25% market).",
  "Journey spoilage uses exponential Q10 decay: 1 - exp(-k * hours * Q10^((T - 20)/10)), with k=0.045 and Q10=2.5 (modelled assumption).",
  "Total loss fraction is clamped to [0, 0.95].",
  "Transport tariffs (Mini Pickup ₹18/km + ₹350, Tempo ₹26/km + ₹600, Truck ₹38/km + ₹1,000) are modelled regional Madhya Pradesh assumptions.",
  "Fallback road routing uses Haversine × 1.3 circuity factor at 55 km/h average speed.",
  "Transport pooling requires same handling group, >= 2h dispatch overlap, <= 18 km pickup detour, and combined load within vehicle capacity.",
];
