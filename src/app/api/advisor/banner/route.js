import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";
import { uploadToS3 } from "@/lib/s3/upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const user = await ValidateAdvisor();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const formData = await req.formData();
    const image = formData.get("image");

    if (!image || typeof image.arrayBuffer !== "function") {
      return NextResponse.json(
        { success: false, message: "Image is required" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await image.arrayBuffer());
    const upload = await uploadToS3({
      file: buffer,
      fileName: image.name || "banner-image",
      mimeType: image.type || "application/octet-stream",
      folder: `banners/${user.id}`,
    });

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("users")
      .update({
        banner_image_url: upload.url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)
      .select("banner_image_url")
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Banner image updated successfully",
      data: { banner_image_url: data.banner_image_url },
    });
  } catch (error) {
    console.error("Banner upload failed:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
