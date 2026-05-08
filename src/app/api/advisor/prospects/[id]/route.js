import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";
import { ValidateUser } from "@/lib/auth/ValidateUser";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getParams(context) {
  return context?.params ? await context.params : {};
}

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

  // if (!email) {
  //   return { error: "Email is required" };
  // }

  // const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // if (!emailPattern.test(email)) {
  //   return { error: "Enter a valid email address" };
  // }

  return {
    data: {
      name,
      phone_number: phoneNumber,
      email: email || "marojuajay111@gmail.com",
      note: note || null,
    },
  };
}

export async function PUT(request, context) {
  const user = await ValidateAdvisor();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await getParams(context);
  const body = await request.json();
  const payload = getValidatedPayload(body);

  if (payload.error) {
    return NextResponse.json({ error: payload.error }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_prospects")
    .update(payload.data)
    .eq("id", id)
    .eq("advisor_id", user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ prospect: data });
}

export async function DELETE(_request, context) {
  const user = await ValidateAdvisor();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await getParams(context);
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("advisor_prospects")
    .delete()
    .eq("id", id)
    .eq("advisor_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function POST(request, context) {
  const user = await ValidateUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  // Get advisorId from params
 const params = await context.params;
const id = params.id;

  if (!id) {
    return NextResponse.json(
      { error: "Advisor ID is required" },
      { status: 400 }
    );
  }

  // Parse body
  const body = await request.json();

  // Validate payload
  const payload = getValidatedPayload(body);
  const supabase = createAdminClient();

  if (payload.error) {
    return NextResponse.json(
      { error: payload.error },
      { status: 400 }
    );
  }
  console.log(id)

  const { data : advisor, error : advisorError } = await supabase.from("advisor_profiles").select("*").eq("profile_slug", id).maybeSingle();

  console.log(advisor)
  if (advisorError) {
    return NextResponse.json(
      { error: advisorError.message },
      { status: 500 }
    );
  }


  // Insert prospect
  const { data, error } = await supabase
    .from("advisor_prospects")
    .insert({
      advisor_id: advisor.advisor_id,
      ...payload.data,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { prospect: data },
    { status: 201 }
  );
}
