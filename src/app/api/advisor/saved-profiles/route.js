import { NextResponse } from "next/server";
import { ValidateUser } from "@/lib/auth/ValidateUser";
import { createAdminClient } from "@/lib/supabase/server";
import {
  getSavedProfiles,
  saveAdvisorProfile,
} from "@/lib/advisor/saved-profiles/savedProfilesService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const user = await ValidateUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const page = request.nextUrl.searchParams.get("page") || 1;
  const limit = request.nextUrl.searchParams.get("limit") || 10;
  const result = await getSavedProfiles(createAdminClient(), user.id, page, limit);

  if (result.error) {
    return NextResponse.json({ success: false, error: result.error }, { status: 500 });
  }

  return NextResponse.json({ success: true, data: result.data, pagination: result.pagination });
}

export async function POST(request) {
  const user = await ValidateUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { advisorProfileId } = await request.json();
  const result = await saveAdvisorProfile(createAdminClient(), user.id, advisorProfileId);

  if (result.error) {
    return NextResponse.json({ success: false, error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    data: result.data,
    message: result.message,
    isNew: result.isNew,
  });
}
