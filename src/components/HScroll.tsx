"use client";

import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";

/** Pins the section and scrolls its track sideways on desktop; stacks on mobile. */
export default function HScroll({ children, head }: { children: ReactNode; head: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useReadyAnim(() => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 960px)", () => {
      const section = ref.current;
      const track = section?.querySelector<HTMLElement>(".hscroll-track");
      if (!section || !track) return;
      const dist = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${dist()}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
      section.querySelectorAll<HTMLElement>(".hcard").forEach((card) => {
        gsap.from(card.querySelector(".hcard-icon"), {
          rotate: -90,
          scale: 0.4,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            containerAnimation: tween,
            start: "left right",
            end: "left 40%",
            scrub: true,
          },
        });
      });
    });

    return () => mm.revert();
  }, ref);

  return (
    <section ref={ref} className="hscroll">
      <div className="hscroll-track">
        <div className="hscroll-head">{head}</div>
        {children}
      </div>
    </section>
  );
}
