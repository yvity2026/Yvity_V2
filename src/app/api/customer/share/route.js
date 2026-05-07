import { apiResponse } from "@/lib/apiResponse";
import { getUser } from "@/lib/auth/Getuser";
import { createAdminClient } from "@/lib/supabase/server";
import crypto from "crypto";
import { NextResponse } from "next/server";

const ALLOWED_SHARE_TYPES = new Set(["self", "client"]);

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function buildChannel(pageSource, shareChannel) {
  const source = normalizeText(pageSource) || "unknown";
  const channel = normalizeText(shareChannel) || "unknown";
  return `${source}:${channel}`;
}

export async function POST(req) {
  try {
    const {
      profileId,
      advisorId,
      pageSource,
      shareChannel,
      shareType: explicitShareType,
    } = await req.json();
    const user = await getUser();
    const supabase = createAdminClient();
    const viewerId = user?.id || null;

    const ip =
      req.headers.get("x-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";
    const anonymousId = crypto
      .createHash("sha256")
      .update(ip + userAgent + "share")
      .digest("hex");

    let profileQuery = supabase
      .from("advisor_profiles")
      .select("id,advisor_id");

    if (profileId) {
      profileQuery = profileQuery.eq("id", profileId);
    } else if (advisorId) {
      profileQuery = profileQuery.eq("advisor_id", advisorId);
    } else {
      return NextResponse.json(
        { error: "profileId or advisorId is required" },
        { status: 400 }
      );
    }

    const { data: advisorProfile, error: profileError } =
      await profileQuery.maybeSingle();

    if (profileError || !advisorProfile?.advisor_id) {
      return NextResponse.json(
        { error: profileError?.message || "Advisor profile not found" },
        { status: 404 }
      );
    }

    const requestedShareType = normalizeText(explicitShareType);
    const shareType = ALLOWED_SHARE_TYPES.has(requestedShareType)
      ? requestedShareType
      : viewerId && viewerId === advisorProfile.advisor_id
        ? "self"
        : "client";
    const channel = buildChannel(pageSource, shareChannel);

    const { data: existing } = await supabase
      .from("advisor_profile_stats")
      .select("id")
      .eq("profile_id", advisorProfile.id)
      .eq("stats_type", "share")
      .or(
        viewerId
          ? `viewer_id.eq.${viewerId}`
          : `anonymous_id.eq.${anonymousId}`
      )
      .gte(
        "created_at",
        new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      )
      .maybeSingle();

    let createdStats = false;

    if (!existing) {
      const { error: statsError } = await supabase
        .from("advisor_profile_stats")
        .insert({
          profile_id: advisorProfile.id,
          viewer_id: viewerId,
          anonymous_id: viewerId ? null : anonymousId,
          stats_type: "share",
        });

      if (statsError) {
        throw statsError;
      }

      createdStats = true;
    }

    const { error: shareEventError } = await supabase
      .from("advisor_share_events")
      .insert({
        advisor_id: advisorProfile.advisor_id,
        user_id: viewerId,
        share_type: shareType,
        channel,
      });

    if (shareEventError) {
      throw shareEventError;
    }

    const recalculateResult = await supabase.rpc("recalculate_advisor_score", {
      p_advisor: advisorProfile.advisor_id,
    });

    if (recalculateResult.error) {
      console.error(
        "recalculate_advisor_score failed after share create:",
        recalculateResult.error
      );
    }

    return apiResponse({
      success: true,
      data: {
        createdStats,
        shareType,
        channel,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
