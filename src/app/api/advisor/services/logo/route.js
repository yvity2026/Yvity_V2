import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { uploadToS3 } from "@/lib/s3/upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const user = await ValidateAdvisor();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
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

    if (!String(image.type || "").startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Only image files are allowed" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await image.arrayBuffer());
    const upload = await uploadToS3({
      file: buffer,
      fileName: image.name || "company-logo",
      mimeType: image.type || "application/octet-stream",
      folder: `service-logos/${user.id}`,
    });

    return NextResponse.json({
      success: true,
      message: "Company logo uploaded successfully",
      data: {
        company_logo_url: upload.url,
      },
    });
  } catch (error) {
    console.error("Company logo upload failed:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
