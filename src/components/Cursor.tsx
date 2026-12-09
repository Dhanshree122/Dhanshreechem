"use client";

import { useEffect, useRef } from "react";

/** Gold drop cursor that stretches with velocity and opens into a ring on hover. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = dot.current;
    if (!el) return;
    document.documentElement.classList.add("has-cursor");

    let x = -100,
      y = -100,
      cx = x,
      cy = y,
      scale = 1,
      target = 1,
      raf = 0;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as Element | null;
      const hov = t?.closest?.("a, button, [data-cursor]");
      const text = t?.closest?.("input, textarea, select");
      target = text ? 0 : hov ? 3.4 : 1;
      el.dataset.state = hov ? "hover" : "";
    };
    const leave = () => (target = 0);

    const tick = () => {
      const dx = x - cx;
      const dy = y - cy;
      cx += dx * 0.2;
      cy += dy * 0.2;
      scale += (target - scale) * 0.16;
      const v = Math.min(Math.hypot(dx, dy) / 80, 0.55);
      const ang = Math.atan2(dy, dx);
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${ang}rad) scale(${
        scale * (1 + v)
      }, ${scale * (1 - v * 0.45)})`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return <div ref={dot} className="cursor" aria-hidden="true" />;
}
