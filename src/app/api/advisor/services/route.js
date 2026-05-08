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

export async function GET() {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_services")
    .select("*")
    .eq("advisor_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ services: data ?? [] });
}

export async function POST(req) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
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
    .insert({
      advisor_id: user.id,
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
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ service: data }, { status: 201 });
}
