import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const normalizeIndianMobile = (value) =>
  String(value || "").replace(/\D/g, "").slice(-10);

const normalizeTestimonial = (testimonial, usersByMobile) => {
  const testimonialType = String(testimonial.testimonial_type || "").toLowerCase();
  const mobileNumber = normalizeIndianMobile(testimonial.mobile_number);
  const matchedUser = mobileNumber ? usersByMobile.get(mobileNumber) ?? null : null;

  return {
    id: testimonial.id,
    name: testimonial.name ?? "",
    role: [testimonial.profession, testimonial.city].filter(Boolean).join(" • "),
    type:
      String(testimonial.respondent_type || "").toLowerCase() === "advisor"
        ? "Advisor"
        : "Customer",
    text: testimonial.content || "",
    rating: Number(testimonial.testimonial_rating ?? 0),
    status: testimonial.status || "submitted",
    hasAudio: testimonialType === "audio",
    hasVideo: testimonialType === "video",
    hasMedia: testimonialType === "audio" || testimonialType === "video",
    testimonialType: testimonial.testimonial_type || null,
    mediaUrl: testimonial.media_url || null,
    replyText:
      testimonial.reply_text ?? testimonial.yvity_reply ?? testimonial.replyText ?? null,
    createdAt: testimonial.created_at || null,
    updatedAt: testimonial.updated_at || null,
    avatarUrl: matchedUser?.selfie_url || null,
  };
};

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("yvity_testimonials")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[API][testimonials] Supabase error:", error);
      return NextResponse.json(
        { success: false, error: error.message || "Failed to fetch testimonials" },
        { status: 500 }
      );
    }

    const testimonialMobiles = [
      ...new Set(
        (data ?? [])
          .map((testimonial) => normalizeIndianMobile(testimonial.mobile_number))
          .filter(Boolean),
      ),
    ];

    let usersByMobile = new Map();

    if (testimonialMobiles.length > 0) {
      const { data: users, error: usersError } = await supabase
        .from("users")
        .select("id, mobile, selfie_url")
        .in("mobile", testimonialMobiles);

      if (usersError) {
        console.error("[API][testimonials] Users lookup error:", usersError);
      } else {
        usersByMobile = new Map(
          (users ?? [])
            .map((user) => [normalizeIndianMobile(user.mobile), user])
            .filter(([mobile]) => Boolean(mobile)),
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: (data ?? []).map((testimonial) =>
        normalizeTestimonial(testimonial, usersByMobile),
      ),
    });
  } catch (error) {
    console.error("[API][testimonials] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
