import { NextResponse } from "next/server";
import { CompareRequestSchema, CompareResponseSchema } from "@/lib/types";
import mockCompareResponse from "@/data/mockCompareResponse.json";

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

    // Phase 0 stub: returns locked mock response.
    // Phase 1 (Member 1) will wire real fetchPrices, fetchWeather, routing, spoilage, transport, ranking, and pooling.
    const validatedResponse = CompareResponseSchema.parse(mockCompareResponse);

    return NextResponse.json(validatedResponse);
  } catch {
    return NextResponse.json(
      { error: "Failed to process compare request" },
      { status: 400 }
    );
  }
}
