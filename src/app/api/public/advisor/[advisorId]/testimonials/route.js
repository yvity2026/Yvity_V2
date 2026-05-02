import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { resolvePublicAdvisorProfile } from "@/lib/advisor/resolvePublicAdvisorId";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const normalizeTestimonial = (testimonial) => ({
  ...testimonial,
  testimonial_rating: testimonial.testimonial_rating ?? testimonial.rating ?? 0,
});

export async function GET(_request, { params }) {
  const { advisorId: advisorKey } = await params;

  if (!advisorKey) {
    return NextResponse.json(
      { success: false, error: "Advisor ID is required" },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  const resolvedProfile = await resolvePublicAdvisorProfile(supabase, advisorKey);

  if (!resolvedProfile) {
    return NextResponse.json(
      { success: false, error: "Advisor not found" },
      { status: 404 },
    );
  }

  if (!resolvedProfile.profile.ispublic_profile) {
    return NextResponse.json(
      { success: false, error: "Advisor profile is private" },
      { status: 403 },
    );
  }

  if (!resolvedProfile.profile.ispublic_testimonials) {
    return NextResponse.json({ success: true, data: [] });
  }

  const { advisorId } = resolvedProfile;

  const { data, error } = await supabase
    .from("advisor_testimonials")
    .select("*")
    .eq("advisor_id", advisorId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    data: (data ?? []).map(normalizeTestimonial),
  });
}

export async function POST(request, { params }) {
  const { advisorId: advisorKey } = await params;
  const body = await request.json();
  const name = String(body.name || "").trim();
  const mobileNumber = String(body.mobileNumber || body.mobile_number || "").trim();
  const testimonialType = String(
    body.testimonialType || body.testimonial_type || "text",
  ).toLowerCase();
  const content = String(body.content || "").trim();
  const mediaUrl = body.mediaUrl || body.media_url || null;
  const testimonialRating = Number(body.testimonialRating || body.rating || 0);

  if (!advisorKey || !name || !mobileNumber || (!content && !mediaUrl)) {
    return NextResponse.json(
      { success: false, error: "Missing required testimonial fields" },
      { status: 400 },
    );
  }

  if (!["text", "audio", "video"].includes(testimonialType)) {
    return NextResponse.json(
      { success: false, error: "Invalid testimonial type" },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  const resolvedProfile = await resolvePublicAdvisorProfile(supabase, advisorKey);

  if (!resolvedProfile) {
    return NextResponse.json(
      { success: false, error: "Advisor not found" },
      { status: 404 },
    );
  }

  if (!resolvedProfile.profile.ispublic_profile) {
    return NextResponse.json(
      { success: false, error: "Advisor profile is private" },
      { status: 403 },
    );
  }

  if (!resolvedProfile.profile.ispublic_testimonials) {
    return NextResponse.json(
      { success: false, error: "Testimonials are not public for this advisor" },
      { status: 403 },
    );
  }

  const { advisorId } = resolvedProfile;

  const { data, error } = await supabase
    .from("advisor_testimonials")
    .insert({
      advisor_id: advisorId,
      name,
      mobile_number: mobileNumber,
      testimonial_type: testimonialType,
      content: testimonialType === "text" ? content : null,
      media_url: testimonialType === "text" ? null : mediaUrl,
      rating: Number.isFinite(testimonialRating) ? testimonialRating : 0,
      status: "pending",
      is_verified: false,
      is_mobile_verified: false,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { success: true, data: normalizeTestimonial(data) },
    { status: 201 },
  );
}
