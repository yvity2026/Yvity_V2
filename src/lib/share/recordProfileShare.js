"use client";

export async function recordProfileShare({
  profileId,
  advisorId,
  pageSource,
  shareChannel,
  shareType,
}) {
  try {
    await fetch("/api/customer/share", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        profileId,
        advisorId,
        pageSource,
        shareChannel,
        shareType,
      }),
    });
  } catch (error) {
    console.error("Failed to record profile share:", error);
  }
}
