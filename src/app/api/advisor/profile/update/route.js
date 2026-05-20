import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const trimString = (value) => (typeof value === "string" ? value.trim() : "");
const asBoolean = (value) => value === true;

function buildServices(existingServices, incomingServices) {
  const existing = Array.isArray(existingServices) ? existingServices : [];
  const incoming = Array.isArray(incomingServices) ? incomingServices : [];
  const incomingFirst = incoming[0] && typeof incoming[0] === "object" ? incoming[0] : {};

  if (existing.length === 0) {
    return incoming.length > 0 ? incoming : [];
  }

  return existing.map((service, index) =>
    index === 0 && service && typeof service === "object"
      ? { ...service, ...incomingFirst }
      : service,
  );
}

export async function PATCH(request) {
  try {
    const advisor = await ValidateAdvisor();

    if (!advisor?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const hasShowContactDetailsUpdate =
      Object.prototype.hasOwnProperty.call(body, "show_contactdetails");
    const name = trimString(body.name);
    const email = trimString(body.email).toLowerCase();
    const dob = trimString(body.dob);
    const gender = trimString(body.gender);
    const city = trimString(body.city);
    const mobile = trimString(body.mobile);
    const profession = trimString(body.profession);

    if (!name || !email || !dob || !gender || !city || !mobile) {
      return NextResponse.json(
        { success: false, message: "Missing required profile fields" },
        { status: 400 },
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
        { status: 400 },
      );
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { success: false, message: "Invalid mobile number" },
        { status: 400 },
      );
    }

    // const license = trimString(body.services?.[0]?.license);
    // if (!/^\d{7}$/.test(license)) {
    //   return NextResponse.json(
    //     { success: false, message: "License number must be exactly 7 digits" },
    //     { status: 400 },
    //   );
    // }

    const supabase = createAdminClient();

    const { data: currentProfile, error: currentProfileError } = await supabase
      .from("advisor_profiles")
      .select("*")
      .eq("advisor_id", advisor.id)
      .maybeSingle();

    if (currentProfileError) {
      throw currentProfileError;
    }

    if (!currentProfile?.id) {
      return NextResponse.json(
        { success: false, message: "Advisor profile not found" },
        { status: 404 },
      );
    }

    if (hasShowContactDetailsUpdate) {
      const { data: updatedAdvisor, error: profileError } = await supabase
        .from("advisor_profiles")
        .update({
          show_contactdetails: asBoolean(body.show_contactdetails),
          updated_at: new Date().toISOString(),
        })
        .eq("id", currentProfile.id)
        .select("*")
        .single();

      if (profileError) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to update advisor profile",
            error: profileError.message,
          },
          { status: 500 },
        );
      }

      return NextResponse.json({
        success: true,
        message: "Profile updated successfully",
        data: {
          advisor: updatedAdvisor,
        },
      });
    }

    const { data: updatedUser, error: userError } = await supabase
      .from("users")
      .update({
        name,
        email,
        dob,
        gender,
        city,
        mobile,
        profession,
        updated_at: new Date().toISOString(),
      })
      .eq("id", advisor.id)
      .select("*")
      .single();

    if (userError) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to update user profile",
          error: userError.message,
        },
        { status: 500 },
      );
    }

    const profileUpdate = {
      services: buildServices(currentProfile.services, body.services),
      ispublic_profile: asBoolean(body.ispublic_profile),
      ispublic_professional: asBoolean(body.ispublic_professional),
      ispublic_services: asBoolean(body.ispublic_services),
      ispublic_achievements: asBoolean(body.ispublic_achievements),
      ispublic_gallery: asBoolean(body.ispublic_gallery),
      ispublic_testimonials: asBoolean(body.ispublic_testimonials),
      show_contactdetails: asBoolean(body.show_contactdetails),
      updated_at: new Date().toISOString(),
    };

    const { data: updatedAdvisor, error: profileError } = await supabase
      .from("advisor_profiles")
      .update(profileUpdate)
      .eq("id", currentProfile.id)
      .select("*")
      .single();

    if (profileError) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to update advisor profile",
          error: profileError.message,
        },
        { status: 500 },
      );
    }

    await supabase.rpc("recalculate_advisor_score", {
      p_advisor: advisor.id,
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user: updatedUser,
        advisor: updatedAdvisor,
      },
    });
  } catch (error) {
    console.error("Failed to update advisor profile:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: error?.message || "Unknown error",
      },
      { status: 500 },
    );
  }
}
