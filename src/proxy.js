import { updateSession } from "../supabase/middleware";
import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth/jwt/VerifyJwt";

const DASHBOARD_PATH = "/dashboard";
const ADVISOR_PATH = "/advisor";
// const PUBLIC_ROOT_PATHS = new Set(["/", "/auth", "/loading", "/services"]);

function isPathOrChild(pathname, basePath) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

function redirectToLogin(request, reason, shouldClearSession = false) {
  const loginUrl = new URL("/", request.url);
  loginUrl.searchParams.set("login", "true");
  loginUrl.searchParams.set("reason", reason);
  loginUrl.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );

  const response = NextResponse.redirect(loginUrl);

  if (shouldClearSession) {
    response.cookies.set("session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}

// function isProtectedRootSlug(pathname) {
//   if (PUBLIC_ROOT_PATHS.has(pathname)) return false;
//   if (pathname.startsWith("/auth/")) return false;
//   if (pathname.startsWith("/loading/")) return false;
//   if (pathname.startsWith("/services/")) return false;

//   return pathname.split("/").filter(Boolean).length === 1;
// }

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const isDashboardRoute = isPathOrChild(pathname, DASHBOARD_PATH);
  const isAdvisorRoute = isPathOrChild(pathname, ADVISOR_PATH);
  // const isPublicProfileRoute = isProtectedRootSlug(pathname);

  // if (isDashboardRoute || isAdvisorRoute || isPublicProfileRoute) {
  if (isDashboardRoute || isAdvisorRoute) {
    const token = request.cookies.get("session")?.value;

    if (!token) {
      return redirectToLogin(request, "login_required");
    }

    const payload = verifyJwt(token);

    if (!payload?.id) {
      return redirectToLogin(request, "invalid_session", true);
    }

    // Advisor-specific authorization is enforced in the advisor layout
    // using fresh database state to avoid stale cookie-role mismatches.
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/advisor/:path*",
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
