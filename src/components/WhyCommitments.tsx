"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";
import { SplitReveal } from "./Motion";
import { SectionLabel } from "./Bits";
import { TLink } from "./Transition";
import BrushCard from "./BrushCard";

const commitments = [
  {
    n: "01",
    tag: "Faster RFQ",
    tone: "paper" as const,
    title: "Clear product taxonomy",
    text: "Grades and packing laid out up front, so your RFQ gets a faster answer.",
    art: (
      <svg viewBox="0 0 180 180" fill="none" className="commit-art-svg" aria-hidden="true">
        <rect x="20" y="20" width="60" height="60" rx="6" stroke="currentColor" strokeWidth="1.2" className="cdraw" />
        <rect x="96" y="20" width="64" height="60" rx="6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" className="cdraw" />
        <rect x="20" y="96" width="60" height="64" rx="6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" className="cdraw" />
        <rect x="96" y="96" width="64" height="64" rx="6" stroke="#d90404" strokeWidth="1.5" className="cdraw" />
        <line x1="34" y1="50" x2="66" y2="50" stroke="currentColor" strokeWidth="1.2" className="cdraw" />
        <line x1="112" y1="50" x2="144" y2="50" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" className="cdraw" />
        <circle cx="128" cy="128" r="8" fill="#d90404" className="cpop" />
      </svg>
    ),
  },
  {
    n: "02",
    tag: "Direct Desk",
    tone: "gold" as const,
    title: "Contact-first model",
    text: "Custom packing and grades are discussed directly with our team — not hidden behind a cart.",
    art: (
      <svg viewBox="0 0 180 180" fill="none" className="commit-art-svg" aria-hidden="true">
        <circle cx="90" cy="90" r="70" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" className="cdraw" />
        <circle cx="90" cy="90" r="48" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" className="cdraw" />
        <circle cx="90" cy="90" r="26" stroke="#d90404" strokeWidth="1.5" className="cdraw" />
        <line x1="20" y1="90" x2="160" y2="90" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" className="cdraw" />
        <line x1="90" y1="20" x2="90" y2="160" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" className="cdraw" />
        <circle cx="90" cy="90" r="7" fill="#d90404" className="cpop" />
      </svg>
    ),
  },
  {
    n: "03",
    tag: "COA & Compliance",
    tone: "gold" as const,
    title: "Documentation support",
    text: "Ask for the paperwork your plant or auditor needs while preparing the order.",
    art: (
      <svg viewBox="0 0 180 180" fill="none" className="commit-art-svg" aria-hidden="true">
        <rect x="44" y="26" width="96" height="128" rx="8" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" className="cdraw" />
        <rect x="32" y="18" width="96" height="128" rx="8" stroke="currentColor" strokeWidth="1.3" className="cdraw" />
        <line x1="50" y1="48" x2="108" y2="48" stroke="currentColor" strokeWidth="1.3" className="cdraw" />
        <line x1="50" y1="68" x2="96" y2="68" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" className="cdraw" />
        <line x1="50" y1="88" x2="88" y2="88" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" className="cdraw" />
        <circle cx="102" cy="116" r="14" stroke="#d90404" strokeWidth="1.6" className="cdraw" />
        <path d="M96 116 L100 120 L108 112" stroke="#d90404" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="cpop" />
      </svg>
    ),
  },
  {
    n: "04",
    tag: "Mumbai Stock",
    tone: "paper" as const,
    title: "Responsive delivery",
    text: "Stock in company-owned facilities lets us commit to dates and keep them.",
    art: (
      <svg viewBox="0 0 180 180" fill="none" className="commit-art-svg" aria-hidden="true">
        <path d="M 28 134 C 52 56, 128 124, 152 46" stroke="#d90404" strokeWidth="1.7" strokeLinecap="round" className="cdraw" />
        <polygon points="28,118 42,126 42,142 28,150 14,142 14,126" stroke="currentColor" strokeWidth="1.3" className="cdraw" />
        <polygon points="152,30 166,38 166,54 152,62 138,54 138,38" stroke="currentColor" strokeWidth="1.3" className="cdraw" />
        <line x1="20" y1="90" x2="160" y2="90" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 6" className="cdraw" />
        <circle cx="28" cy="134" r="5" fill="#d90404" className="cpop" />
        <circle cx="152" cy="46" r="5" fill="#d90404" className="cpop" />
      </svg>
    ),
  },
];

export default function WhyCommitments() {
  const secRef = useRef<HTMLElement>(null);

  useReadyAnim(() => {
    const sec = secRef.current;
    if (!sec || prefersReducedMotion()) return;

    const cards = gsap.utils.toArray<HTMLElement>(".commit-card", sec);

    cards.forEach((card, i) => {
      const fromX = i % 2 === 0 ? -24 : 24;
      const draws = card.querySelectorAll<SVGGeometryElement>(".cdraw");
      const pops = card.querySelectorAll<SVGElement>(".cpop");
      const texts = card.querySelectorAll<HTMLElement>(".commit-stagger");

      draws.forEach((el) => {
        const len = el.getTotalLength ? el.getTotalLength() : 260;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(pops, { scale: 0, transformOrigin: "center center" });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: "top 86%",
          once: true,
        },
      });

      tl.from(
        card,
        {
          y: 56,
          x: fromX,
          scale: 0.96,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          force3D: true,
        },
        0,
      )
        .from(
          texts,
          {
            y: 20,
            opacity: 0,
            duration: 0.85,
            stagger: 0.07,
            ease: "power3.out",
            force3D: true,
          },
          0.18,
        )
        .to(
          draws,
          {
            strokeDashoffset: 0,
            duration: 1.25,
            stagger: 0.06,
            ease: "power2.out",
          },
          0.24,
        )
        .to(
          pops,
          {
            scale: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: "back.out(2)",
          },
          0.62,
        );
    });
  }, secRef);

  return (
    <section ref={secRef} className="section commitments">
      <div className="wrap">
        <div className="grid12 sec-head">
          <SectionLabel n="02" className="c-1-3">
            How we work with you
          </SectionLabel>
          <SplitReveal as="h2" className="t-h2 c-4-9">
            Built for buyers who <em>plan ahead.</em>
          </SplitReveal>
        </div>

        <div className="commit-grid">
          {commitments.map((c) => (
            <BrushCard
              key={c.n}
              className={`commit-card commit-card--${c.tone} rounded-xl`}
              fillColor={c.tone === "paper" ? "#f5c62c" : "#f3efe6"}
              leadColor={c.tone === "paper" ? "#f5c62c" : "#f3efe6"}
            >
              <div className="commit-top mono commit-stagger">
                <span className="commit-step">
                  <span className="value-hex" aria-hidden="true" />
                  Step {c.n}
                </span>
                <span className="commit-tag">{c.tag}</span>
              </div>

              <div className="commit-art" aria-hidden="true">
                {c.art}
              </div>

              <div className="commit-body">
                <h3 className="commit-title commit-stagger">{c.title}</h3>
                <p className="commit-text commit-stagger">{c.text}</p>
              </div>

              <span className="commit-big" aria-hidden="true">
                {c.n}
              </span>
            </BrushCard>
          ))}
        </div>

        <div className="commit-foot">
          <p className="commit-foot-copy">
            Ready to plan your next supply cycle? Speak directly with our Mumbai desk.
          </p>
          <TLink href="/contact" className="btn btn-gold">
            <span>Request a quote</span>
          </TLink>
        </div>
      </div>
    </section>
  );
}
