import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth/Getuser";
import { resolvePublicAdvisorProfile } from "@/lib/advisor/resolvePublicAdvisorId";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATS_TYPES = new Set(["view", "share", "contact"]);
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

function getAnonymousId(request, statsType) {
  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";

  return crypto
    .createHash("sha256")
    .update(`${ip}:${userAgent}:${statsType}`)
    .digest("hex");
}

function getDuplicateWindowStart() {
  return new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
}

async function resolveViewerId(supabase) {
  const user = await getUser();
  return user?.id || null;
}

async function getStatsCount(supabase, profileId, statsType) {
  let query = supabase
    .from("advisor_profile_stats")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", profileId);

  if (statsType) {
    query = query.eq("stats_type", statsType);
  }

  const { count, error } = await query;

  if (error) {
    throw error;
  }

  return count ?? 0;
}

export async function GET(request, context) {
  try {
    const { advisorId: advisorKey } = await context.params;
    const { searchParams } = new URL(request.url);
    const rawStatsType = String(searchParams.get("statsType") || "")
      .trim()
      .toLowerCase();
    const statsType = rawStatsType || null;

    if (statsType && !ALLOWED_STATS_TYPES.has(statsType)) {
      return NextResponse.json(
        { success: false, error: "Invalid statsType" },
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

    const profileId = resolvedProfile.profile.id;

    if (statsType) {
      const totalCount = await getStatsCount(supabase, profileId, statsType);

      return NextResponse.json({
        success: true,
        data: {
          profileId,
          statsType,
          totalCount,
        },
      });
    }

    const { data, error } = await supabase
      .from("advisor_profile_stats")
      .select("stats_type")
      .eq("profile_id", profileId);

    if (error) {
      throw error;
    }

    const counts = {
      view: 0,
      share: 0,
      contact: 0,
    };

    for (const item of data ?? []) {
      const type = item?.stats_type;
      if (ALLOWED_STATS_TYPES.has(type)) {
        counts[type] += 1;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        profileId,
        totalCount: (data ?? []).length,
        counts,
      },
    });
  } catch (error) {
    console.error("Failed to fetch advisor profile stats:", error);

    return NextResponse.json(
      { success: false, error: "Failed to fetch advisor profile stats" },
      { status: 500 },
    );
  }
}

export async function POST(request, context) {
  try {
    const { advisorId: advisorKey } = await context.params;
    const body = await request.json();
    const statsType = String(body?.statsType || body?.stats_type || "")
      .trim()
      .toLowerCase();

    if (!ALLOWED_STATS_TYPES.has(statsType)) {
      return NextResponse.json(
        { success: false, error: "Valid statsType is required" },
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

    const profileId = resolvedProfile.profile.id;
    const viewerId = await resolveViewerId(supabase);
    const anonymousId = viewerId ? null : getAnonymousId(request, statsType);

    let existingQuery = supabase
      .from("advisor_profile_stats")
      .select("id")
      .eq("profile_id", profileId)
      .eq("stats_type", statsType)
      .gte("created_at", getDuplicateWindowStart());

    existingQuery = viewerId
      ? existingQuery.eq("viewer_id", viewerId)
      : existingQuery.eq("anonymous_id", anonymousId);

    const { data: existingStat, error: existingError } =
      await existingQuery.maybeSingle();

    if (existingError) {
      throw existingError;
    }

    let created = false;

    if (!existingStat) {
      const { error: insertError } = await supabase
        .from("advisor_profile_stats")
        .insert({
          profile_id: profileId,
          viewer_id: viewerId,
          anonymous_id: anonymousId,
          stats_type: statsType,
        });

      if (insertError) {
        throw insertError;
      }

      created = true;
    }

    const totalCount = await getStatsCount(supabase, profileId, statsType);

    return NextResponse.json(
      {
        success: true,
        data: {
          profileId,
          statsType,
          created,
          totalCount,
        },
      },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    console.error("Failed to create advisor profile stat:", error);

    return NextResponse.json(
      { success: false, error: "Failed to create advisor profile stat" },
      { status: 500 },
    );
  }
}
