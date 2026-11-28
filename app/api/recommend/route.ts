import { NextResponse } from "next/server";
import { CropRecommendRequestSchema, rankCrops } from "@/lib/cropRanking";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CropRecommendRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = rankCrops(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error("/api/recommend error:", err);
    return NextResponse.json(
      { error: "Failed to generate crop recommendations" },
      { status: 500 }
    );
  }
}
