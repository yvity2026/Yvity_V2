import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";
import { uploadToS3 } from "@/lib/s3/upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_gallery")
    .select("*")
    .eq("advisor_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data: data ?? [] });
}

export async function POST(req) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const image = formData.get("image");
  const caption = String(formData.get("caption") || "");
  const category = String(formData.get("category") || "");

  if (!image || typeof image.arrayBuffer !== "function") {
    return NextResponse.json(
      { success: false, message: "Image is required" },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await image.arrayBuffer());
  const upload = await uploadToS3({
    file: buffer,
    fileName: image.name || "gallery-image",
    mimeType: image.type || "application/octet-stream",
    folder: `gallery/${user.id}`,
  });

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_gallery")
    .insert({
      advisor_id: user.id,
      image_url: upload.url,
      caption,
      category,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data }, { status: 201 });
}

export async function PATCH(req) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  const body = await req.json();
  if (!id) {
    return NextResponse.json({ success: false, message: "Missing id" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_gallery")
    .update({ caption: body.caption })
    .eq("id", id)
    .eq("advisor_id", user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data });
}

export async function DELETE(req) {
  const user = await ValidateAdvisor();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ success: false, message: "Missing id" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("advisor_gallery")
    .delete()
    .eq("id", id)
    .eq("advisor_id", user.id);

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
