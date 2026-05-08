import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const normalizeDateValue = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}$/.test(trimmed)) return `${trimmed}-01-01`;
  return null;
};

async function getParams(context) {
  return context?.params ? await context.params : {};
}

export async function PUT(request, context) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await getParams(context);
  const body = await request.json();
  const fromYear = normalizeDateValue(body.fromYear);
  const toYear = normalizeDateValue(body.toYear);
  const numberOfClients = String(body.numberOfClients || "").trim();
  const numberOfClimes = String(body.numberOfClimes || "").trim();
  const experience = String(body.experience || "").trim();
  const shortSummary = String(body.shortSummary || "").trim();
  const companyLogoUrl = String(body.companyLogoUrl || "").trim();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_services")
    .update({
      service_type: body.serviceType,
      company: body.company,
      experience_years: experience ? Number(experience) : null,
      from_year: fromYear,
      to_year: toYear,
      no_of_clients: numberOfClients ? Number(numberOfClients) : null,
      number_of_climes: numberOfClimes ? Number(numberOfClimes) : null,
      key_services: body.services,
      short_summary: shortSummary || null,
      company_logo_url: companyLogoUrl || null,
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
