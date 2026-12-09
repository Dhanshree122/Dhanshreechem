"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useEffect, type RefObject } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs `cb` once fonts are ready and the intro loader has finished.
 * Returns a cancel function.
 */
export function whenReady(cb: () => void) {
  let cancelled = false;
  const go = () => {
    if (cancelled) return;
    document.fonts.ready.then(() => {
      if (!cancelled) cb();
    });
  };
  if (document.documentElement.classList.contains("is-loading")) {
    window.addEventListener("dsc:loaded", go, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("dsc:loaded", go);
    };
  }
  go();
  return () => {
    cancelled = true;
  };
}

/** Create GSAP animations after the loader/fonts, scoped and auto-reverted on unmount. */
export function useReadyAnim(fn: () => void, scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const ctx = gsap.context(() => {}, scope.current ?? undefined);
    const cancel = whenReady(() => {
      ctx.add(fn);
      ScrollTrigger.refresh();
    });
    return () => {
      cancel();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
