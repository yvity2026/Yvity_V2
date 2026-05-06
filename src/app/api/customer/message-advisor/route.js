import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { sendMail } from "@/lib/email/mailer";
import { buildAdvisorContactEmail } from "@/lib/email/templates/advisorContactEmail";

const trimString = (value) => (typeof value === "string" ? value.trim() : "");

export async function POST(request) {
  try {
    const body = await request.json();
    const advisorUserId = trimString(body.advisorUserId);
    const advisorProfileId = trimString(body.advisorProfileId);
    const senderName = trimString(body.senderName);
    const message = trimString(body.message);
    const profileUrl = trimString(body.profileUrl);

    if (!advisorUserId || !advisorProfileId || !senderName || !message) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 },
      );
    }

    if (senderName.length < 2) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid name" },
        { status: 400 },
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        {
          success: false,
          message: "Message should be at least 10 characters long",
        },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();
    const { data: advisorUser, error } = await supabase
      .from("users")
      .select(`
        id,
        name,
        email,
        advisor_profiles!inner (
          id,
          ispublic_profile
        )
      `)
      .eq("id", advisorUserId)
      .eq("advisor_profiles.id", advisorProfileId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    const advisorProfile = Array.isArray(advisorUser?.advisor_profiles)
      ? advisorUser.advisor_profiles[0]
      : advisorUser?.advisor_profiles;

    if (!advisorUser?.id || !advisorProfile?.id || !advisorProfile?.ispublic_profile) {
      return NextResponse.json(
        { success: false, message: "Advisor profile not found" },
        { status: 404 },
      );
    }

    if (!advisorUser.email) {
      return NextResponse.json(
        { success: false, message: "Advisor email is not available" },
        { status: 400 },
      );
    }

    const emailContent = buildAdvisorContactEmail({
      advisorName: advisorUser.name,
      senderName,
      message,
      profileUrl,
    });

    await sendMail({
      to: advisorUser.email,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
    });

    return NextResponse.json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Failed to send advisor contact email:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to send message right now",
        error: error?.message || "Unknown error",
      },
      { status: 500 },
    );
  }
}
