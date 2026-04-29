import crypto from "crypto";

const SECRET = process.env.NEXT_PUBLIC_CODE_SECRET || "dfgfhgjmhgnmghmnghg28984265fgetgteogbUYGNUYG76n6nt76t7t76T76tb67f6TFBG6";

export function generateAuthCode(userId) {
  if (!SECRET) {
    throw new Error("CODE_SECRET is not defined");
  }

  const payload = `${userId}.${Date.now()}`;

  const signature = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("hex");

  const raw = `${payload}.${signature}`;

  // ✅ safe base64 encoding
  return Buffer.from(raw)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}