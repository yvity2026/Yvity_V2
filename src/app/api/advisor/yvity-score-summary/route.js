import { NextResponse } from "next/server";
import { getAdvisorScorePageData } from "@/lib/advisor-score/getAdvisorScorePageData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const scorePageData = await getAdvisorScorePageData();

    return NextResponse.json({
      success: true,
      data: scorePageData?.score ?? {
        total: 0,
        max: 100,
        identity: 0,
        visibility: 0,
        trust: 0,
      },
    });
  } catch (error) {
    console.error("Failed to load YVITY score summary:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load YVITY score summary",
      },
      { status: 500 },
    );
  }
}
