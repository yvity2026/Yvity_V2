import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUS_VALUES = new Set(["pending", "approved", "rejected"]);

const parseReplyText = (body) => {
  const value = body?.reply_text ?? body?.replyText;

  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  return normalized.length ? normalized : "";
};

export async function DELETE(_request, context) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("advisor_testimonials")
    .delete()
    .eq("id", id)
    .eq("advisor_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function PATCH(request, context) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await request.json();
  const supabase = createAdminClient();
  const status =
    typeof body?.status === "string" ? body.status.trim().toLowerCase() : null;
  const replyText = parseReplyText(body);
  const hasReplyField =
    Object.prototype.hasOwnProperty.call(body ?? {}, "reply_text") ||
    Object.prototype.hasOwnProperty.call(body ?? {}, "replyText");
  const hasStatusField = Object.prototype.hasOwnProperty.call(body ?? {}, "status");

  if (!hasStatusField && !hasReplyField) {
    return NextResponse.json(
      { error: "Nothing to update" },
      { status: 400 }
    );
  }

  if (hasStatusField && hasReplyField) {
    return NextResponse.json(
      { error: "Update status and reply separately" },
      { status: 400 }
    );
  }

  if (hasStatusField) {
    if (!ALLOWED_STATUS_VALUES.has(status)) {
      return NextResponse.json(
        { error: "Invalid testimonial status" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("advisor_testimonials")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("advisor_id", user.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, data });
  }

  if (replyText === "") {
    return NextResponse.json(
      { error: "Reply text is required" },
      { status: 400 }
    );
  }

  const { data: testimonial, error: testimonialError } = await supabase
    .from("advisor_testimonials")
    .select("id, reply_text")
    .eq("id", id)
    .eq("advisor_id", user.id)
    .maybeSingle();

  if (testimonialError) {
    return NextResponse.json({ error: testimonialError.message }, { status: 500 });
  }

  if (!testimonial) {
    return NextResponse.json({ error: "Testimonial not found" }, { status: 404 });
  }

  if (testimonial.reply_text) {
    return NextResponse.json(
      { error: "Reply already added for this testimonial" },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("advisor_testimonials")
    .update({
      reply_text: replyText,
      reply_created_at: now,
      reply_updated_at: now,
      updated_at: now,
    })
    .eq("id", id)
    .eq("advisor_id", user.id)
    .is("reply_text", null)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json(
      { error: "Reply already added for this testimonial" },
      { status: 409 }
    );
  }

  return NextResponse.json({ success: true, data });
}

export async function PUT(request, context) {
  return PATCH(request, context);
}
