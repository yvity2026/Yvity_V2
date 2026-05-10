import { createAdminClient } from "@/lib/supabase/server";
import { generateToken } from "@/lib/auth/jwt/GenerateToken";
import { NextResponse } from "next/server";
import { AUTH_DASHBOARD_PATH } from "@/lib/auth/redirects";

export async function POST(req) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({
        message: "Missing userId",
        success: false,
        statusCode: 1,
        data: null,
        error: "userId is required",
      });
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("users")
      .select("id, device_tokens, roles")
      .eq("id", userId)
      .single();

    if (error || !data) {
      return NextResponse.json({
        message: "User not found",
        success: false,
        statusCode: 2,
        data: null,
        error: error?.message || "No user found",
      });
    }

    // set cookie
    const sessionToken = generateToken(
      {
        id: data.id,
        roles: Array.isArray(data.roles) ? data.roles : ["customer"],
      },
      "30d",
    );

    const response = NextResponse.json({
      message: "User verified successfully",
      success: true,
      statusCode: 3,
      data: {
        userId: data.id,
        deviceTokens: data.device_tokens,
      },
      redirectUrl: AUTH_DASHBOARD_PATH,
      error: null,
    });

    response.cookies.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    return NextResponse.json({
      message: "Internal server error",
      success: false,
      statusCode: 4,
      data: null,
      error: error.message,
    });
  }
}
