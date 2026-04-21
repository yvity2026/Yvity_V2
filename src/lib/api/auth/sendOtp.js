export async function sendOtp(phone) {
  console.info("[client:auth] sendOtp called", { phone });
  const res = await fetch("/api/auth/send-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  const data = await res.json();
  return res.ok ? data : { error: data.error || "Unable to send OTP" };
}
