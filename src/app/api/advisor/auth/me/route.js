import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const advisorUser = await ValidateAdvisor();

    if (!advisorUser?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Advisor not found",
          data: null,
        },
        { status: 404 },
      );
    }

    const supabase = createAdminClient();
    const { data: profile, error } = await supabase
      .from("advisor_profiles")
      .select("*")
      .eq("advisor_id", advisorUser.id)
      .maybeSingle();

    if (error) {
      throw error;
    }
console.log({
          ...advisorUser,
          ...(profile ?? {}),
        })
    return NextResponse.json(
      {
        success: true,
        message: "Advisor retrieved successfully",
        data: {
          ...advisorUser,
          ...(profile ?? {}),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to load advisor auth profile:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
        error: error?.message || "Unknown error",
        data: null,
      },
      { status: 500 },
    );
  }
}
