import { NextResponse } from "next/server";
import mandisData from "@/data/mandis.json";
import { fetchMandiPrices } from "@/lib/mandi/fetchPrices";
import type { MandiInfo } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const crop = searchParams.get("crop") || "Tomato";
  const state = searchParams.get("state") || "Madhya Pradesh";

  const mandis = (mandisData as MandiInfo[]).filter(
    (m) => m.state.toLowerCase() === state.toLowerCase()
  );

  const result = await fetchMandiPrices(
    crop,
    state,
    mandis.length > 0 ? mandis : (mandisData as MandiInfo[])
  );

  return NextResponse.json({
    crop,
    state,
    ...result,
    fetchedAt: new Date().toISOString(),
  });
}
