import { renderToBuffer } from "@react-pdf/renderer";
import { createAdminClient } from "@/lib/supabase/server";
import { getPublicAdvisorPdfData } from "@/lib/advisor/publicProfileData";
import PublicAdvisorProfileDocument from "@/lib/pdf/PublicAdvisorProfileDocument";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sanitizeFileName(value) {
  const text = String(value || "advisor-profile")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return text || "advisor-profile";
}

export async function GET(request, context) {
  try {
    const { advisorId: advisorKey } = await context.params;

    if (!advisorKey) {
      return Response.json(
        { success: false, error: "Advisor ID is required" },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();
    const pdfData = await getPublicAdvisorPdfData(supabase, advisorKey);
    const profile = pdfData?.profile || {};
    const user = profile?.user || profile;
    const advisor = profile?.advisor_profiles || {};
    const profileSlugOrId = advisor?.profile_slug || advisorKey;
    const fileName = `${sanitizeFileName(
      advisor?.profile_slug || user?.name || advisorKey,
    )}-profile.pdf`;
    const pdfBuffer = await renderToBuffer(
      <PublicAdvisorProfileDocument
        baseUrl={
          process.env.NEXT_PUBLIC_BASE_URL ||
          process.env.NEXT_PUBLIC_APP_URL ||
          process.env.APP_URL ||
          process.env.SITE_URL ||
          request.nextUrl.origin
        }
        data={pdfData}
        profileSlugOrId={profileSlugOrId}
      />,
    );

    return new Response(pdfBuffer, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": String(pdfBuffer.length),
        "Content-Type": "application/pdf",
      },
      status: 200,
    });
  } catch (error) {
    const status = Number(error?.status) || 500;
    const message = error?.message || "Failed to generate advisor profile PDF";

    return Response.json(
      { success: false, error: message },
      { status },
    );
  }
}
