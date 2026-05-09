import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getPublicAdvisorProfileData } from "@/lib/advisor/publicProfileData";

export async function GET(req, context) {
  try {
    const { id } = await context.params;
    const supabase = createAdminClient();
    const data = await getPublicAdvisorProfileData(supabase, id);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: Number(error?.status) || 500 },
    );
  }
}
