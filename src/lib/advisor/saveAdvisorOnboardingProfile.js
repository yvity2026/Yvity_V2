import { buildUniqueAdvisorProfileSlug } from "@/lib/advisor/profileSlug";

const normalizeDateValue = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}$/.test(trimmed)) return `${trimmed}-01-01`;
  return null;
};

const normalizeCertificateUrl = (value) => {
  const trimmed = String(value || "").trim();
  return trimmed || "";
};

const normalizeServices = (services = []) =>
  services.map((service) => ({
    service: service.service,
    company: service.company,
    license: service.license,
    experience:
      service.experience === null ||
      service.experience === undefined ||
      service.experience === ""
        ? null
        : Number(service.experience),
    designation: service.designation || "",
    fromYear: normalizeDateValue(service.fromYear),
    toYear: normalizeDateValue(service.toYear),
    numberOfClients:
      service.numberOfClients === null ||
      service.numberOfClients === undefined ||
      service.numberOfClients === ""
        ? null
        : Number(service.numberOfClients),
    keyServices: Array.isArray(service.keyServices)
      ? service.keyServices.map((item) => String(item).trim()).filter(Boolean)
      : Array.isArray(service.services)
        ? service.services.map((item) => String(item).trim()).filter(Boolean)
        : [],
  }));

const buildEmbeddedServices = (services) =>
  services.map((service) => ({
    service: service.service,
    company: service.company,
    license: service.license,
    experience: service.experience,
    designation: service.designation,
    fromYear: service.fromYear,
    toYear: service.toYear,
    numberOfClients: service.numberOfClients,
    services: service.keyServices,
    key_services: service.keyServices,
  }));

const buildAdvisorServicesPayload = (userId, services) =>
  services.map((service) => ({
    advisor_id: userId,
    service_type: service.service,
    company: service.company,
    experience_years: service.experience,
    key_services: service.keyServices,
    no_of_clients: service.numberOfClients,
    from_year: service.fromYear,
    to_year: service.toYear,
  }));

export async function saveAdvisorOnboardingProfile({
  supabase,
  userId,
  userName,
  advisorRoleId,
  services,
  bio,
  designation,
  certificateUrl,
}) {
  const trimmedBio = String(bio || "").trim();

  if (!userId || !userName) {
    return { error: new Error("User details are required") };
  }

  if (!advisorRoleId || !Array.isArray(services) || services.length === 0 || !trimmedBio) {
    return {
      error: new Error("advisor_role_id, services and bio are required"),
    };
  }

  const normalizedServices = normalizeServices(services);
  const profileDesignation = designation || normalizedServices[0]?.designation || null;
  const now = new Date().toISOString();

  const { data: existingProfile, error: existingProfileError } = await supabase
    .from("advisor_profiles")
    .select("id, profile_slug, iridai_certificate_url")
    .eq("advisor_id", userId)
    .maybeSingle();

  if (existingProfileError) {
    return { error: existingProfileError };
  }

  const profileSlug =
    existingProfile?.profile_slug ||
    (await buildUniqueAdvisorProfileSlug(supabase, userName, userId));
  const nextCertificateUrl =
    normalizeCertificateUrl(certificateUrl) ||
    normalizeCertificateUrl(existingProfile?.iridai_certificate_url);
  const profilePayload = {
    advisor_id: userId,
    advisor_role_id: advisorRoleId,
    short_bio: trimmedBio,
    iridai_certificate_url: nextCertificateUrl,
    profile_slug: profileSlug,
    designation: profileDesignation,
    services: buildEmbeddedServices(normalizedServices),
    updated_at: now,
  };

  let profile = null;
  let profileError = null;

  if (existingProfile?.id) {
    ({ data: profile, error: profileError } = await supabase
      .from("advisor_profiles")
      .update(profilePayload)
      .eq("id", existingProfile.id)
      .select()
      .single());
  } else {
    ({ data: profile, error: profileError } = await supabase
      .from("advisor_profiles")
      .insert([profilePayload])
      .select()
      .single());
  }

  if (profileError) {
    return { error: profileError };
  }

  const { error: deleteServicesError } = await supabase
    .from("advisor_services")
    .delete()
    .eq("advisor_id", userId);

  if (deleteServicesError) {
    return { error: deleteServicesError };
  }

  const advisorServicesPayload = buildAdvisorServicesPayload(
    userId,
    normalizedServices,
  );

  if (advisorServicesPayload.length > 0) {
    const { error: advisorServicesError } = await supabase
      .from("advisor_services")
      .insert(advisorServicesPayload);

    if (advisorServicesError) {
      return { error: advisorServicesError };
    }
  }

  return { data: profile };
}
