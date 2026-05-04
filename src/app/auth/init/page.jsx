"use client";

import { useEffect } from "react";
import { AUTH_DASHBOARD_PATH, AUTH_FALLBACK_PATH } from "@/lib/auth/redirects";

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return decodeURIComponent(parts.pop().split(";").shift());
  }
  return null;
}

export default function InitPage() {
  useEffect(() => {
    const userId = getCookie("yvity_user_id");

    if (!userId) {
      window.location.href = AUTH_FALLBACK_PATH;
      return;
    }

    fetch("/api/auth/sync", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId }),
    })
      .then(async (res) => {
        const result = await res.json().catch(() => null);
        if (res.ok && result?.success) {
          window.location.href = result.redirectUrl || AUTH_DASHBOARD_PATH;
          return;
        }

        window.location.href = AUTH_FALLBACK_PATH;
      })
      .catch(() => {
        window.location.href = AUTH_FALLBACK_PATH;
      });
  }, []);

  return <p>Loading...</p>;
}
