import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/server";
import { S3_FOLDERS } from "@/lib/s3/Types";
import { uploadToS3 } from "@/lib/s3/upload";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const advisor = await ValidateAdvisor();

    if (!advisor?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const supabase = createAdminClient();
    const { data: existingProfile, error: existingProfileError } =
      await supabase
        .from("advisor_profiles")
        .select("id,subscription_plan,account_status")
        .eq("advisor_id", advisor.id)
        .maybeSingle();

    if (existingProfileError) {
      throw existingProfileError;
    }

    if (!existingProfile?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Complete your advisor profile before uploading intro video",
        },
        { status: 400 },
      );
    }

    const plan = String(existingProfile.subscription_plan || "free").toLowerCase();
    const accountStatus = String(
      existingProfile.account_status || "active",
    ).toLowerCase();

    if (!(plan === "gold" && accountStatus === "active")) {
      return NextResponse.json(
        {
          success: false,
          message: "Intro video upload is available only for active Gold advisors",
        },
        { status: 403 },
      );
    }

    const formData = await request.formData();
    const video = formData.get("video");

    if (!(video instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Video file is required" },
        { status: 400 },
      );
    }

    const uploadResult = await uploadToS3({
      file: Buffer.from(await video.arrayBuffer()),
      fileName: video.name || `${advisor.id}-intro-video.mp4`,
      mimeType: video.type || "video/mp4",
      folder: S3_FOLDERS.intro_video,
    });

    const { error: updateError } = await supabase
      .from("advisor_profiles")
      .update({
        intro_url: uploadResult.url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingProfile.id);

    if (updateError) {
      throw updateError;
    }

    await supabase.rpc("recalculate_advisor_score", {
      p_advisor: advisor.id,
    });

    const { data: profile, error: profileError } = await supabase
      .from("advisor_profiles")
      .select("*")
      .eq("advisor_id", advisor.id)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    return NextResponse.json({
      success: true,
      message: "Intro video uploaded successfully",
      data: {
        profile,
        url: uploadResult.url,
      },
    });
  } catch (error) {
    console.error("Failed to upload advisor intro video:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to upload intro video",
        error: error?.message || "Unknown error",
      },
      { status: 500 },
    );
  }
}
