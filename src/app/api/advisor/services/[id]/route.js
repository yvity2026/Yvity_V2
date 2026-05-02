import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getParams(context) {
  return context?.params ? await context.params : {};
}

export async function PUT(request, context) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await getParams(context);
  const body = await request.json();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_services")
    .update({
      service_type: body.serviceType,
      company: body.company,
      experience_years: Number(body.experience),
      key_services: body.services,
    })
    .eq("id", id)
    .eq("advisor_id", user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ service: data });
}

export async function DELETE(_request, context) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await getParams(context);
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("advisor_services")
    .delete()
    .eq("id", id)
    .eq("advisor_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
