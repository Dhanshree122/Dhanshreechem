"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";

type Tag = "h1" | "h2" | "h3" | "p" | "div" | "span" | "blockquote";

/** Lines slide up out of a mask as they enter the viewport. */
export function SplitReveal({
  as = "div",
  className = "",
  children,
  delay = 0,
  immediate = false,
}: {
  as?: Tag;
  className?: string;
  children: ReactNode;
  delay?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const Comp = as as ElementType;
  useReadyAnim(() => {
    const el = ref.current;
    if (!el) return;
    gsap.set(el, { visibility: "visible" });
    if (prefersReducedMotion()) return;
    const split = SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.25,
          ease: "expo.out",
          stagger: 0.09,
          delay,
          scrollTrigger: immediate ? undefined : { trigger: el, start: "top 90%", once: true },
        });
      },
    });
    return () => split.revert();
  }, ref);
  return (
    <Comp ref={ref} className={`split ${className}`}>
      {children}
    </Comp>
  );
}

/** Words light up one by one as you scroll through the block. */
export function ScrubText({ className = "", children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useReadyAnim(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const split = SplitText.create(el, { type: "words" });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: true },
      },
    );
    return () => split.revert();
  }, ref);
  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}

/** Fade + rise for any block. Children with [data-stagger] animate in sequence. */
export function Reveal({
  className = "",
  children,
  y = 48,
  as = "div",
}: {
  className?: string;
  children: ReactNode;
  y?: number;
  as?: Tag;
}) {
  const ref = useRef<HTMLElement>(null);
  const Comp = as as ElementType;
  useReadyAnim(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const kids = el.querySelectorAll("[data-stagger]");
    gsap.from(kids.length ? kids : el, {
      y,
      opacity: 0,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  }, ref);
  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>
  );
}

/** Element drifts at a different speed while scrolling. */
export function Parallax({
  className = "",
  children,
  speed = 0.2,
}: {
  className?: string;
  children: ReactNode;
  speed?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useReadyAnim(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.fromTo(
      el,
      { yPercent: speed * 100 },
      {
        yPercent: -speed * 100,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  }, ref);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Counts up to a number when it enters the viewport. */
export function Counter({ to, from = 0, suffix = "" }: { to: number; from?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useReadyAnim(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = `${to}${suffix}`;
      return;
    }
    const st = { v: from };
    el.textContent = `${from}${suffix}`;
    ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      once: true,
      onEnter: () =>
        gsap.to(st, {
          v: to,
          duration: 2,
          ease: "power3.out",
          onUpdate: () => {
            el.textContent = `${Math.round(st.v)}${suffix}`;
          },
        }),
    });
  }, ref);
  return (
    <span ref={ref}>
      {to}
      {suffix}
    </span>
  );
}

/** Button/element that leans toward the pointer. */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useReadyAnim(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, ref);
  return (
    <span ref={ref} className="magnetic">
      {children}
    </span>
  );
}

export function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const row = (
    <div className="marquee-row" aria-hidden="true">
      {items.map((t, i) => (
        <span key={i} className={`marquee-item${i % 2 ? " is-outline" : ""}`}>
          {t}
          <svg viewBox="0 0 100 100" className="marquee-hex">
            <path d="M50 3 L90.7 26.5 L90.7 73.5 L50 97 L9.3 73.5 L9.3 26.5 Z" />
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`marquee${reverse ? " is-reverse" : ""}`}>
      <span className="sr-only">{items.join(", ")}</span>
      <div className="marquee-track">
        {row}
        {row}
      </div>
    </div>
  );
}
