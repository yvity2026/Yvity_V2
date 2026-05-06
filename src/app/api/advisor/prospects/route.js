import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getValidatedPayload(body) {
  const name = String(body?.name || "").trim();
  const phoneNumber = String(body?.phone_number || body?.phoneNumber || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();
  const note = String(body?.note || "").trim();

  if (!name) {
    return { error: "Name is required" };
  }

  if (!/^[A-Za-z\s]+$/.test(name)) {
    return { error: "Name should contain only letters and spaces" };
  }

  if (!phoneNumber) {
    return { error: "Phone number is required" };
  }

  if (!/^\d{10}$/.test(phoneNumber)) {
    return { error: "Phone number must be exactly 10 digits" };
  }

  if (!email) {
    return { error: "Email is required" };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return { error: "Enter a valid email address" };
  }

  return {
    data: {
      name,
      phone_number: phoneNumber,
      email,
      note: note || null,
    },
  };
}

export async function GET() {
  const user = await ValidateAdvisor();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_prospects")
    .select("*")
    .eq("advisor_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ prospects: data ?? [] });
}

export async function POST(request) {
  const user = await ValidateAdvisor();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const payload = getValidatedPayload(body);

  if (payload.error) {
    return NextResponse.json({ error: payload.error }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_prospects")
    .insert({
      advisor_id: user.id,
      ...payload.data,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ prospect: data }, { status: 201 });
}
