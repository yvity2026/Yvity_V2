import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { generateToken } from "@/lib/auth/jwt/GenerateToken";
import { verifyCode } from "@/lib/auth/validate";
import {
  AUTH_DASHBOARD_PATH,
  AUTH_FALLBACK_PATH,
} from "@/lib/auth/redirects";

export async function completeValidation(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL(AUTH_FALLBACK_PATH, request.url));
  }

  const result = await verifyCode(code);

  if (!result) {
    return NextResponse.redirect(new URL(AUTH_FALLBACK_PATH, request.url));
  }

  const supabase = createAdminClient();
  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("id", result.userId)
    .maybeSingle();

  if (!user) {
    return NextResponse.redirect(new URL(AUTH_FALLBACK_PATH, request.url));
  }

  const sessionToken = await generateToken(
    {
      id: user.id,
      roles: user.roles,
    },
    "30d",
  );

  const response = NextResponse.redirect(
    new URL(AUTH_DASHBOARD_PATH, request.url),
  );

  response.cookies.set("session", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
