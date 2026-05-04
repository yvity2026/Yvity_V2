import { ValidateUser } from "@/lib/auth/ValidateUser";
import { activateAdvisorPlan } from "@/lib/advisor/activateAdvisorPlan";
import { generateToken } from "@/lib/auth/jwt/GenerateToken";
import { createAdminClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const user = await ValidateUser();

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { data: activationData, error: activationError } =
      await activateAdvisorPlan(supabase, user.id, "free", user.roles);

    if (activationError) {
      console.error("Failed to activate free plan:", activationError);
      return NextResponse.json(
        { error: activationError.message || "Failed to activate free plan" },
        { status: 500 },
      );
    }

    const response = NextResponse.json({
      success: true,
      plan: "free",
      activation: activationData,
    });

    const sessionToken = generateToken(
      {
        id: user.id,
        roles: activationData.roles,
      },
      "30d",
    );

    response.cookies.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error("Activate free plan error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
