import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_achievements")
    .select("*")
    .eq("advisor_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ achievements: data ?? [] });
}

export async function POST(req) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_achievements")
    .insert({
      advisor_id: user.id,
      title: body.title,
      type: body.type,
      image_url: body.image_url,
      organisation: body.organisation,
      description: body.description,
      icon: body.icon,
      achievement_year: body.achievement_year,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ achievement: data }, { status: 201 });
}
