import { NextResponse } from "next/server";
import { AUTH_FALLBACK_PATH } from "@/lib/auth/redirects";

function clearCookie(response, name) {
  response.cookies.set(name, "", {
    path: "/",
    maxAge: 0,
    expires: new Date(0),
    httpOnly: name === "session",
    secure: true,
    sameSite: "lax",
  });
}

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully",
    redirect_url: AUTH_FALLBACK_PATH,
  });

  ["session", "yvity_user_id"].forEach((name) => clearCookie(response, name));

  return response;
}
