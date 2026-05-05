export const WHATSAPP_TEMPLATES = {
  LOGIN_OTP: {
    name: "login_otp",
    language: "en",
    bodyParams: ["otp"],
    buttonParams: ["otp"],
    button: {
      sub_type: "url",
      index: "0",
      parameterType: "text",
    },
  },
  TESTIMONIAL_REQUEST_WITH_PROFILE: {
    name: "testimonial_request_with_profile",
    language: "en",
    bodyParams: ["client_name", "personal_message", "profile_link"],
  },
};
