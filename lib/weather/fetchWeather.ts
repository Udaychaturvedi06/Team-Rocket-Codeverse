import { WEATHER_CONFIG } from "@/lib/config";
import type { LatLng } from "@/lib/types";

export interface WeatherResult {
  tempC: number;
  weatherSource: "live" | "fallback";
}

interface OpenMeteoResponse {
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
  };
}

/**
 * Fetches forecasted max temperature for the dispatch date from Open-Meteo.
 * Falls back to WEATHER_CONFIG.fallbackTempC on failure or timeout.
 */
export async function fetchMaxTemp(
  location: LatLng,
  dispatchTime: string
): Promise<WeatherResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEATHER_CONFIG.timeoutMs);

  try {
    const datePart = dispatchTime.slice(0, 10);
    const url = new URL(WEATHER_CONFIG.openMeteoBaseUrl);
    url.searchParams.set("latitude", String(location.lat));
    url.searchParams.set("longitude", String(location.lng));
    url.searchParams.set("daily", "temperature_2m_max");
    url.searchParams.set("timezone", "Asia/Kolkata");
    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
      url.searchParams.set("start_date", datePart);
      url.searchParams.set("end_date", datePart);
    } else {
      url.searchParams.set("forecast_days", "1");
    }

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: 1800 },
    });

    if (!res.ok) {
      return {
        tempC: WEATHER_CONFIG.fallbackTempC,
        weatherSource: "fallback",
      };
    }

    const json = (await res.json()) as OpenMeteoResponse;
    const maxTemp = json.daily?.temperature_2m_max?.[0];

    if (typeof maxTemp !== "number" || !Number.isFinite(maxTemp)) {
      return {
        tempC: WEATHER_CONFIG.fallbackTempC,
        weatherSource: "fallback",
      };
    }

    return {
      tempC: Number(maxTemp.toFixed(1)),
      weatherSource: "live",
    };
  } catch {
    return {
      tempC: WEATHER_CONFIG.fallbackTempC,
      weatherSource: "fallback",
    };
  } finally {
    clearTimeout(timer);
  }
}
