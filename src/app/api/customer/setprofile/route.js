import { apiResponse } from "@/lib/apiResponse";
import { ValidateUser } from "@/lib/auth/ValidateUser";
import { saveAdvisorOnboardingProfile } from "@/lib/advisor/saveAdvisorOnboardingProfile";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { advisor_role_id, services, certificate_url, bio, designation } = body;

    if (
      !Array.isArray(services) ||
      services.length === 0 ||
      !bio ||
      !advisor_role_id
    ) {
      return apiResponse(
        "Missing required fields",
        false,
        400,
        "",
        "advisor_role_id, services and bio are required",
      );
    }

    const user = await ValidateUser();
    if (!user) {
      return apiResponse(
        "Unauthorized",
        false,
        401,
        "",
        "Unable to get token from session",
      );
    }

    const supabase = createAdminClient();
    const { data: profile, error: profileError } =
      await saveAdvisorOnboardingProfile({
        supabase,
        userId: user.id,
        userName: user.name,
        advisorRoleId: advisor_role_id,
        services,
        bio,
        designation,
        certificateUrl: certificate_url,
      });

    if (profileError) {
      return apiResponse(
        "Failed to save services",
        false,
        500,
        "",
        profileError.message,
      );
    }

    return apiResponse("Profile created successfully", true, 200, profile);
  } catch (error) {
    console.error(error);
    return apiResponse("Internal server error", false, 500, "", error.message);
  }
}
