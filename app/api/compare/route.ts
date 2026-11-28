import { NextResponse } from "next/server";
import mandisData from "@/data/mandis.json";
import farmersData from "@/data/farmers.json";
import panIndiaSnapshot from "@/data/snapshots/pan-india-mandis.json";
import { DEFAULT_DEMO_ORIGINS, MODEL_ASSUMPTIONS } from "@/lib/config";
import { geocodeMandi, geocodeUserLocation } from "@/lib/geocoding";
import {
  fetchLiveMarketsForState,
  fetchMandiPrices,
} from "@/lib/mandi/fetchPrices";
import { parseDispatchMs, simulatePooling } from "@/lib/pooling";
import { rankMandis, type MandiCandidateInput } from "@/lib/ranking";
import { getRouteInfo } from "@/lib/routing";
import { haversineKm } from "@/lib/transport";
import {
  CompareRequestSchema,
  CompareResponseSchema,
  type Farmer,
  type LatLng,
  type MandiInfo,
} from "@/lib/types";
import { fetchMaxTemp } from "@/lib/weather/fetchWeather";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface PanIndiaMandiEntry {
  id: string;
  name: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  prices: Record<string, number>;
}

function getPanIndiaFallbackMandis(
  origin: LatLng,
  state: string,
  crop: string
): {
  mandis: MandiInfo[];
  pricesByMandi: Record<string, number>;
  priceDate: string;
} {
  const entries = panIndiaSnapshot.mandis as PanIndiaMandiEntry[];
  const lowerState = state.toLowerCase();

  const sorted = [...entries].sort((a, b) => {
    const aSame = a.state.toLowerCase() === lowerState ? 0 : 1;
    const bSame = b.state.toLowerCase() === lowerState ? 0 : 1;
    if (aSame !== bSame) return aSame - bSame;
    return (
      haversineKm(origin, { lat: a.lat, lng: a.lng }) -
      haversineKm(origin, { lat: b.lat, lng: b.lng })
    );
  });

  const top4 = sorted.slice(0, 4);
  const mandis: MandiInfo[] = [];
  const pricesByMandi: Record<string, number> = {};

  for (const item of top4) {
    mandis.push({
      id: item.id,
      name: item.name,
      district: item.district,
      state: item.state,
      lat: item.lat,
      lng: item.lng,
      agmarknetMarket: item.name,
    });
    pricesByMandi[item.id] = item.prices[crop] ?? item.prices.Tomato ?? 2400;
  }

  return {
    mandis,
    pricesByMandi,
    priceDate: panIndiaSnapshot.priceDate,
  };
}

function generateSimulatedFarmers(
  origin: LatLng,
  targetMandi: LatLng,
  crop: string,
  dispatchTime: string
): Farmer[] {
  const safeBaseMs = parseDispatchMs(dispatchTime);
  const iso = (offsetHours: number) =>
    new Date(safeBaseMs + offsetHours * 3600 * 1000).toISOString();

  const lerp = (t: number): LatLng => ({
    lat: Number((origin.lat + (targetMandi.lat - origin.lat) * t).toFixed(4)),
    lng: Number((origin.lng + (targetMandi.lng - origin.lng) * t).toFixed(4)),
  });

  const mismatchCrop = crop === "Tomato" ? "Onion" : "Tomato";

  return [
    {
      id: "sim-1",
      name: "Rajesh K. (Simulated)",
      village: "En-route Cluster A",
      crop,
      quantityKg: 650,
      location: lerp(0.3),
      dispatchWindowStart: iso(-0.5),
      dispatchWindowEnd: iso(3),
    },
    {
      id: "sim-2",
      name: "Anita S. (Simulated)",
      village: "En-route Cluster B",
      crop,
      quantityKg: 450,
      location: lerp(0.55),
      dispatchWindowStart: iso(0),
      dispatchWindowEnd: iso(3.5),
    },
    {
      id: "sim-3",
      name: "Mahesh P. (Simulated)",
      village: "Nearby Village C",
      crop,
      quantityKg: 500,
      location: lerp(0.4),
      dispatchWindowStart: iso(5),
      dispatchWindowEnd: iso(8),
    },
    {
      id: "sim-4",
      name: "Kavita M. (Simulated)",
      village: "Nearby Village D",
      crop: mismatchCrop,
      quantityKg: 700,
      location: lerp(0.25),
      dispatchWindowStart: iso(0),
      dispatchWindowEnd: iso(3),
    },
    {
      id: "sim-5",
      name: "Dinesh T. (Simulated)",
      village: "Off-route Farm E",
      crop,
      quantityKg: 600,
      location: {
        lat: Number((origin.lat - 0.45).toFixed(4)),
        lng: Number((origin.lng + 0.35).toFixed(4)),
      },
      dispatchWindowStart: iso(0),
      dispatchWindowEnd: iso(3),
    },
  ];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CompareRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      crop,
      state,
      quantityKg,
      location,
      locationQuery,
      dispatchTime,
      tempOffsetC,
    } = parsed.data;

    const trimmedQuery = locationQuery?.trim();
    const isDynamicPanIndia =
      Boolean(trimmedQuery) &&
      trimmedQuery!.toLowerCase() !== "bhopal" &&
      trimmedQuery!.toLowerCase() !== "bhopal (mp)";

    let effectiveLocation = location;
    let effectiveState = state;
    let resolvedLocationName: string | undefined;
    let mandis: MandiInfo[] = [];
    let pricesByMandi: Record<string, number> = {};
    let priceSource: "live" | "cache" = "cache";
    let priceDate = new Date().toISOString().slice(0, 10);

    if (isDynamicPanIndia && trimmedQuery) {
      const geocoded = await geocodeUserLocation(trimmedQuery);
      if (!geocoded) {
        return NextResponse.json(
          {
            error: `Could not locate "${trimmedQuery}" in India. Try a city name (e.g., Nashik, Kolar, Lucknow) or a 6-digit pincode.`,
          },
          { status: 404 }
        );
      }

      effectiveLocation = { lat: geocoded.lat, lng: geocoded.lng };
      effectiveState = geocoded.state;
      resolvedLocationName = geocoded.displayName;

      const liveMarkets = await fetchLiveMarketsForState(crop, effectiveState, 4);
      if (liveMarkets && liveMarkets.markets.length > 0) {
        // Resolve mandi coordinates sequentially with 300ms spacing for Nominatim politeness
        for (let i = 0; i < liveMarkets.markets.length; i++) {
          const quote = liveMarkets.markets[i];
          if (i > 0) await sleep(300);
          const coords = await geocodeMandi(
            quote.market,
            quote.district,
            quote.state
          );
          if (!coords) continue;

          const id = `live-${quote.market
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")}-${i}`;

          mandis.push({
            id,
            name: quote.market,
            district: quote.district,
            state: quote.state,
            lat: coords.lat,
            lng: coords.lng,
            agmarknetMarket: quote.market,
          });
          pricesByMandi[id] = quote.modalPricePerQuintal;
        }

        if (mandis.length > 0) {
          priceSource = liveMarkets.priceSource;
          priceDate = liveMarkets.priceDate;
        }
      }

      if (mandis.length === 0) {
        // Graceful Pan-India regional snapshot fallback when live Agmarknet is unavailable
        const fallback = getPanIndiaFallbackMandis(
          effectiveLocation,
          effectiveState,
          crop
        );
        mandis = fallback.mandis;
        pricesByMandi = fallback.pricesByMandi;
        priceSource = "cache";
        priceDate = fallback.priceDate;
      }
    } else {
      // Calibrated Bhopal / MP demo & offline fallback path
      const allMandis = mandisData as MandiInfo[];
      const filteredMandis = allMandis.filter(
        (m) => m.state.toLowerCase() === effectiveState.toLowerCase()
      );
      mandis = filteredMandis.length > 0 ? filteredMandis : allMandis;

      const priceResult = await fetchMandiPrices(crop, effectiveState, mandis);
      pricesByMandi = priceResult.pricesByMandi;
      priceSource = priceResult.priceSource;
      priceDate = priceResult.priceDate;
    }

    // Fetch origin weather & all mandi routes in parallel
    const [weatherResult, routeResults] = await Promise.all([
      fetchMaxTemp(effectiveLocation, dispatchTime),
      Promise.all(
        mandis.map((m) =>
          getRouteInfo(effectiveLocation, { lat: m.lat, lng: m.lng })
        )
      ),
    ]);

    const effectiveTempC = weatherResult.tempC + tempOffsetC;

    const candidates: MandiCandidateInput[] = mandis.map((mandi, idx) => {
      const route = routeResults[idx];
      return {
        mandi,
        distanceKm: route.distanceKm,
        travelHours: route.travelHours,
        routingSource: route.routingSource,
        tempC: effectiveTempC,
        modalPricePerQuintal: pricesByMandi[mandi.id] ?? 2400,
      };
    });

    const { results, winner } = rankMandis({
      crop,
      quantityKg,
      candidates,
    });

    const winningResult = results[0];
    const winningMandiInfo =
      mandis.find((m) => m.id === winningResult.mandiId) ?? mandis[0];

    const distFromBhopalKm = haversineKm(
      effectiveLocation,
      DEFAULT_DEMO_ORIGINS[0]
    );
    const poolingFarmers =
      distFromBhopalKm <= 50 && crop === "Tomato"
        ? (farmersData as Farmer[])
        : generateSimulatedFarmers(
            effectiveLocation,
            { lat: winningMandiInfo.lat, lng: winningMandiInfo.lng },
            crop,
            dispatchTime
          );

    const pooling = simulatePooling({
      userCrop: crop,
      userQuantityKg: quantityKg,
      userLocation: effectiveLocation,
      userDispatchTime: dispatchTime,
      targetMandi: winningMandiInfo,
      targetMandiDistanceKm: winningResult.distanceKm,
      userSoloCost: winningResult.transportCost,
      farmers: poolingFarmers,
    });

    const responsePayload = CompareResponseSchema.parse({
      meta: {
        priceSource,
        priceDate,
        weatherSource: weatherResult.weatherSource,
        fetchedAt: new Date().toISOString(),
        resolvedOrigin: effectiveLocation,
        resolvedLocationName,
      },
      results,
      winner,
      pooling,
      assumptions: MODEL_ASSUMPTIONS,
    });

    return NextResponse.json(responsePayload);
  } catch (err) {
    console.error("/api/compare error:", err);
    return NextResponse.json(
      { error: "Failed to process compare request" },
      { status: 500 }
    );
  }
}
