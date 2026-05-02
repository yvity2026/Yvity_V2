import { NextResponse } from "next/server";
import { ValidateUser } from "@/lib/auth/ValidateUser";
import { createAdminClient } from "@/lib/supabase/server";
import { removeSavedProfile } from "@/lib/advisor/saved-profiles/savedProfilesService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(_request, context) {
  const user = await ValidateUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { advisorProfileId } = await context.params;
  const result = await removeSavedProfile(createAdminClient(), user.id, advisorProfileId);

  if (result.error) {
    return NextResponse.json({ success: false, error: result.error }, { status: 400 });
  }

  return NextResponse.json({ success: true, data: result.data, message: result.message });
}
