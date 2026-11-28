import { NextResponse } from "next/server";
import mandisData from "@/data/mandis.json";
import farmersData from "@/data/farmers.json";
import { MODEL_ASSUMPTIONS } from "@/lib/config";
import { fetchMandiPrices } from "@/lib/mandi/fetchPrices";
import { simulatePooling } from "@/lib/pooling";
import { rankMandis, type MandiCandidateInput } from "@/lib/ranking";
import { getRouteInfo } from "@/lib/routing";
import {
  CompareRequestSchema,
  CompareResponseSchema,
  type Farmer,
  type MandiInfo,
} from "@/lib/types";
import { fetchMaxTemp } from "@/lib/weather/fetchWeather";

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

    const { crop, state, quantityKg, location, dispatchTime, tempOffsetC } =
      parsed.data;

    const allMandis = mandisData as MandiInfo[];
    const filteredMandis = allMandis.filter(
      (m) => m.state.toLowerCase() === state.toLowerCase()
    );
    const mandis = filteredMandis.length > 0 ? filteredMandis : allMandis;

    // Fetch prices, origin weather, and all mandi routes in parallel
    const [priceResult, weatherResult, routeResults] = await Promise.all([
      fetchMandiPrices(crop, state, mandis),
      fetchMaxTemp(location, dispatchTime),
      Promise.all(mandis.map((m) => getRouteInfo(location, { lat: m.lat, lng: m.lng }))),
    ]);

    const effectiveTempC = weatherResult.tempC + tempOffsetC;

    const candidates: MandiCandidateInput[] = mandis.map((mandi, idx) => {
      const route = routeResults[idx];
      const modalPricePerQuintal =
        priceResult.pricesByMandi[mandi.id] ?? 2400;

      return {
        mandi,
        distanceKm: route.distanceKm,
        travelHours: route.travelHours,
        routingSource: route.routingSource,
        tempC: effectiveTempC,
        modalPricePerQuintal,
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

    const pooling = simulatePooling({
      userCrop: crop,
      userQuantityKg: quantityKg,
      userLocation: location,
      userDispatchTime: dispatchTime,
      targetMandi: winningMandiInfo,
      targetMandiDistanceKm: winningResult.distanceKm,
      userSoloCost: winningResult.transportCost,
      farmers: farmersData as Farmer[],
    });

    const responsePayload = CompareResponseSchema.parse({
      meta: {
        priceSource: priceResult.priceSource,
        priceDate: priceResult.priceDate,
        weatherSource: weatherResult.weatherSource,
        fetchedAt: new Date().toISOString(),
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
