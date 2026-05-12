"use client";

import { useEffect } from "react";

const OVERFLOW_LOCK = "hidden";
const OVERFLOW_UNLOCK = "";
const MODAL_Z_INDEX_THRESHOLD = 100;
const VIEWPORT_COVERAGE_THRESHOLD = 0.9;

function isFullscreenFixedOverlay(element) {
  if (!(element instanceof HTMLElement)) {
    return false;
  }

  const style = window.getComputedStyle(element);

  if (style.position !== "fixed") {
    return false;
  }

  const zIndex = Number(style.zIndex || 0);

  if (!Number.isFinite(zIndex) || zIndex < MODAL_Z_INDEX_THRESHOLD) {
    return false;
  }

  const rect = element.getBoundingClientRect();
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;

  if (!viewportWidth || !viewportHeight) {
    return false;
  }

  const coversWidth = rect.width >= viewportWidth * VIEWPORT_COVERAGE_THRESHOLD;
  const coversHeight =
    rect.height >= viewportHeight * VIEWPORT_COVERAGE_THRESHOLD;
  const anchoredToViewport =
    Math.abs(rect.top) <= 2 &&
    Math.abs(rect.left) <= 2;

  return coversWidth && coversHeight && anchoredToViewport;
}

function hasVisibleModalOverlay() {
  const allElements = Array.from(document.body.querySelectorAll("*"));

  return allElements.some((element) => {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const style = window.getComputedStyle(element);

    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      Number(style.opacity || 1) === 0
    ) {
      return false;
    }

    return isFullscreenFixedOverlay(element);
  });
}

export default function GlobalScrollLock() {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;

    const syncScrollLock = () => {
      document.body.style.overflow = hasVisibleModalOverlay()
        ? OVERFLOW_LOCK
        : originalOverflow || OVERFLOW_UNLOCK;
    };

    syncScrollLock();

    const observer = new MutationObserver(() => {
      syncScrollLock();
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "style"],
      childList: true,
      subtree: true,
    });

    window.addEventListener("resize", syncScrollLock);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncScrollLock);
      document.body.style.overflow = originalOverflow || OVERFLOW_UNLOCK;
    };
  }, []);

  return null;
}
