import { apiResponse } from "@/lib/apiResponse";
import { ValidateUser } from "@/lib/auth/ValidateUser";
import { buildUniqueAdvisorProfileSlug } from "@/lib/advisor/profileSlug";
import { createAdminClient } from "@/lib/supabase/server";

const normalizeDateValue = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}$/.test(trimmed)) return `${trimmed}-01-01`;
  return null;
};

const normalizeCertificateUrl = (value) => {
  const trimmed = String(value || "").trim();
  return trimmed || "pending";
};

export async function POST(req) {
  try {
    // 1. Parse body
    const body = await req.json();
    const { advisor_role_id, services, certificate_url, bio, designation } = body;
    const profileDesignation = designation || services?.[0]?.designation || null;

    // 2. Validate input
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

    // 3. Get user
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
    const profileSlug = await buildUniqueAdvisorProfileSlug(
      supabase,
      user.name,
      user.id,
    );

    const normalizedServices = services.map((s) => ({
      service: s.service,
      company: s.company,
      license: s.license,
      experience:
        s.experience === null || s.experience === undefined || s.experience === ""
          ? null
          : Number(s.experience),
      designation: s.designation || "",
      fromYear: normalizeDateValue(s.fromYear),
      toYear: normalizeDateValue(s.toYear),
      numberOfClients:
        s.numberOfClients === null ||
        s.numberOfClients === undefined ||
        s.numberOfClients === ""
          ? null
          : Number(s.numberOfClients),
      keyServices: Array.isArray(s.keyServices)
        ? s.keyServices.map((item) => String(item).trim()).filter(Boolean)
        : Array.isArray(s.services)
          ? s.services.map((item) => String(item).trim()).filter(Boolean)
          : [],
    }));

    // 5. Insert profile
    const { data: profile, error: profileError } = await supabase
      .from("advisor_profiles")
      .insert([
        {
          advisor_id: user.id,
          advisor_role_id,
          short_bio: bio,
          iridai_certificate_url: normalizeCertificateUrl(certificate_url),
          profile_slug: profileSlug,
          designation: profileDesignation,
          services: normalizedServices.map((s) => ({
            service: s.service,
            company: s.company,
            license: s.license,
            experience: s.experience,
            designation: s.designation,
            fromYear: s.fromYear,
            toYear: s.toYear,
            numberOfClients: s.numberOfClients,
            services: s.keyServices,
            key_services: s.keyServices,
          })),
        },
      ])
      .select()
      .single();

    if (profileError) {
      return apiResponse(
        "Failed to save services",
        false,
        500,
        "",
        profileError.message,
      );
    }

    const advisorServicesPayload = normalizedServices.map((service) => ({
      advisor_id: user.id,
      service_type: service.service,
      company: service.company,
      experience_years: service.experience,
      key_services: service.keyServices,
      no_of_clients: service.numberOfClients,
      from_year: service.fromYear,
      to_year: service.toYear,
    }));

    const { error: advisorServicesError } = await supabase
      .from("advisor_services")
      .insert(advisorServicesPayload);

    if (advisorServicesError) {
      await supabase.from("advisor_profiles").delete().eq("id", profile.id);

      return apiResponse(
        "Failed to save advisor services",
        false,
        500,
        "",
        advisorServicesError.message,
      );
    }

    // 7. Success
    return apiResponse("Profile created successfully", true, 200, profile);
  } catch (error) {
    console.error(error);
    return apiResponse("Internal server error", false, 500, "", error.message);
  }
}
