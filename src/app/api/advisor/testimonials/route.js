import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const normalizeTestimonial = (testimonial, usersById) => ({
  ...testimonial,
  testimonial_rating: testimonial.testimonial_rating ?? testimonial.rating ?? 0,
  user: testimonial.user_id ? usersById.get(testimonial.user_id) ?? null : null,
});

export async function GET(request) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createAdminClient();
  const type = request.nextUrl.searchParams.get("type");
  const normalizedType = type?.trim().toLowerCase();
  let query = supabase
    .from("advisor_testimonials")
    .select("*")
    .eq("advisor_id", user.id)
    .order("created_at", { ascending: false });

  if (["text", "audio", "video"].includes(normalizedType)) {
    query = query.eq("testimonial_type", normalizedType);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const userIds = [
    ...new Set((data ?? []).map((item) => item.user_id).filter(Boolean)),
  ];
  let usersById = new Map();

  if (userIds.length) {
    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("id,name,selfie_url")
      .in("id", userIds);

    if (usersError) {
      return NextResponse.json({ error: usersError.message }, { status: 500 });
    }

    usersById = new Map((users ?? []).map((item) => [item.id, item]));
  }

  return NextResponse.json({
    success: true,
    data: (data ?? []).map((item) => normalizeTestimonial(item, usersById)),
  });
}
