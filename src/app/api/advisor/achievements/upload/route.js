import { uploadToS3 } from "@/lib/s3/upload";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { success: false, error: "Media file is required" },
        { status: 400 }
      );
    }

    // Determine S3 folder
    let folder = "achievement_images"; // Default folder for achievements
    // Upload to S3
    const upload = await uploadToS3({
      file: Buffer.from(await file.arrayBuffer()),
      fileName: `${Date.now()}-${file.name.replace(/\s/g, "-")}`,
      mimeType: file.type || "application/octet-stream",
      folder: folder,
    });

    return NextResponse.json({
      success: true,
      url: upload.url,
      data: upload,
    });
  } catch (error) {
    console.error("S3 Upload Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Upload failed" },
      { status: 500 }
    );
  }
}