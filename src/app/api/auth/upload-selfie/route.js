import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "eu-north-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export async function POST(request) {
  try {
    const { imageBase64, mobile } = await request.json();

    if (!imageBase64) {
      return NextResponse.json(
        { error: "Image data is required" },
        { status: 400 }
      );
    }

    // Extract base64 payload (remove the data:image/png;base64, prefix)
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    // Generate unique filename using mobile or timestamp
    const ext = "png";
    const filename = `selfies/${mobile || "guest"}_${Date.now()}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: filename,
      Body: buffer,
      ContentEncoding: "base64",
      ContentType: "image/png",
    });

    await s3Client.send(command);

    // Construct the public URL assuming the bucket allows public read
    // or return the key for presigned url fetching later.
    // Standard format: https://[bucket-name].s3.[region].amazonaws.com/[key]
    const uploadedUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION || "eu-north-1"}.amazonaws.com/${filename}`;

    return NextResponse.json({ success: true, url: uploadedUrl });
  } catch (error) {
    console.error("[upload-selfie] error:", error);
    return NextResponse.json(
      { error: "Failed to upload selfie" },
      { status: 500 }
    );
  }
}
