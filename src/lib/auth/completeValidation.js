import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { generateToken } from "@/lib/auth/jwt/GenerateToken";
import { verifyCode } from "@/lib/auth/validate";

const REDIRECTION_LINK =
  process.env.NODE_ENV === "production"
    ? process.env.DASHBOARD_PRODUCTION_FALLBACK
    : process.env.DASHBOARD_LOCAL_FALLBACK;

const POST_LOGIN_REDIRECT_PATH = "/dashboard";

export async function completeValidation(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL(REDIRECTION_LINK, request.url));
  }

  const result = await verifyCode(code);

  if (!result) {
    return NextResponse.redirect(new URL(REDIRECTION_LINK, request.url));
  }

  const supabase = createAdminClient();
  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("id", result.userId)
    .maybeSingle();

  if (!user) {
    return NextResponse.redirect(new URL(REDIRECTION_LINK, request.url));
  }

  const sessionToken = await generateToken(
    {
      id: user.id,
      roles: user.roles,
    },
    "30d",
  );

  const response = NextResponse.redirect(
    new URL(POST_LOGIN_REDIRECT_PATH, request.url),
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
