import { NextResponse } from "next/server";
import { getLandingStats } from "@/lib/landing/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getLandingStats();

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Failed to load landing stats:", error);

    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal Server Error",
      },
      { status: 500 },
    );
  }
}
