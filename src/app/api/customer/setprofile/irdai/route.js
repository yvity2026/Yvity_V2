import { NextResponse } from "next/server";
import { ValidateUser } from "@/lib/auth/ValidateUser";
import { createAdminClient } from "@/lib/supabase/server";

//const isValidLicense = (value) => /^\d{7}$/.test(String(value || "").trim());

const updateServicesWithLicense = (services, licenseNumber) => {
  if (!Array.isArray(services)) return [];

  return services.map((service) => ({
    ...service,
    license: licenseNumber,
  }));
};

export async function PATCH(req) {
  try {
    const user = await ValidateUser();
    if (!user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const licenseNumber = String(body.license_number || "").trim();
    const certificateUrl = String(body.certificate_url || "").trim();

    // if (!isValidLicense(licenseNumber)) {
    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message: "IRDAI license number must be exactly 7 digits",
    //     },
    //     { status: 400 },
    //   );
    // }

    if (!certificateUrl) {
      return NextResponse.json(
        { success: false, message: "Certificate URL is required" },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();

    const { data: currentProfile, error: fetchError } = await supabase
      .from("advisor_profiles")
      .select("id, services")
      .eq("advisor_id", user.id)
      .maybeSingle();

    if (fetchError) {
      throw fetchError;
    }

    if (!currentProfile?.id) {
      return NextResponse.json(
        { success: false, message: "Advisor profile not found" },
        { status: 404 },
      );
    }

    const updatedServices = updateServicesWithLicense(
      currentProfile.services,
      licenseNumber,
    );
    const now = new Date().toISOString();

    const { data: advisorProfile, error: profileError } = await supabase
      .from("advisor_profiles")
      .update({
        services: updatedServices,
        iridai_certificate_url: certificateUrl,
        account_status: "under_review",
        updated_at: now,
      })
      .eq("id", currentProfile.id)
      .select("*")
      .single();

    if (profileError) {
      throw profileError;
    }

    const { error: userError } = await supabase
      .from("users")
      .update({
        // Keep the auth/account record in a valid state; advisor review status
        // is tracked on advisor_profiles.account_status.
        account_status: "active",
        account_status_updated_at: now,
        account_status_reason: null,
      })
      .eq("id", user.id);

    if (userError) {
      throw userError;
    }

    return NextResponse.json({
      success: true,
      message: "IRDAI details submitted successfully",
      data: advisorProfile,
    });
  } catch (error) {
    console.error("Failed to submit IRDAI details:", error);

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
