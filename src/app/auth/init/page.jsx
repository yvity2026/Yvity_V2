"use client";

import { useEffect } from "react";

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
      window.location.href = "/";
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
          window.location.href = result.redirectUrl || "/dashboard";
          return;
        }

        window.location.href = "/";
      })
      .catch(() => {
        window.location.href = "/";
    });
  }, []);

  return <p>Loading...</p>;
}
