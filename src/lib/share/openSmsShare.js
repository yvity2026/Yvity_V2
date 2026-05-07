"use client";

import toast from "react-hot-toast";

function isMobileDevice() {
  if (typeof navigator === "undefined") {
    return false;
  }

  return /android|iphone|ipad|ipod|windows phone/i.test(
    navigator.userAgent || "",
  );
}

export async function openSmsShare(message) {
  const encodedMessage = encodeURIComponent(String(message || ""));

  if (!encodedMessage) {
    toast.error("SMS message is not available");
    return;
  }

  if (isMobileDevice()) {
    window.location.href = `sms:?&body=${encodedMessage}`;
    return;
  }

  try {
    await navigator.clipboard.writeText(String(message || ""));
    toast.success("SMS sharing works on phone. Message copied instead.");
  } catch (error) {
    console.error("Failed to copy SMS text:", error);
    window.prompt("SMS sharing works on phone. Copy this message:", message);
  }
}
