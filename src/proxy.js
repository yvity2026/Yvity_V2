import { updateSession } from "../supabase/middleware";

export async function proxy(request) {
  return await updateSession(request);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
