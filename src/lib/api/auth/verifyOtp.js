export async function verifyOtp(phone, token, deviceToken = "") {
  console.info("[client:auth] verifyOtp called", {
    phone,
    tokenLength: String(token || "").length,
  });
  const res = await fetch("/api/auth/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, token, deviceToken }),
  });
  const data = await res.json();
  return res.ok ? data : { error: data.error || "OTP verification failed" };
}
