import { NextResponse } from "next/server";
import { DEFAULT_DEMO_ORIGINS } from "@/lib/config";
import { fetchMaxTemp } from "@/lib/weather/fetchWeather";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat") ?? DEFAULT_DEMO_ORIGINS[0].lat);
  const lng = Number(searchParams.get("lng") ?? DEFAULT_DEMO_ORIGINS[0].lng);
  const date = searchParams.get("date") ?? new Date().toISOString().slice(0, 10);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "Invalid lat/lng" }, { status: 400 });
  }

  const weather = await fetchMaxTemp({ lat, lng }, date);

  return NextResponse.json({
    lat,
    lng,
    date,
    ...weather,
    fetchedAt: new Date().toISOString(),
  });
}
