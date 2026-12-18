"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";
import { Reveal, SplitReveal } from "../Motion";
import { TLink } from "../Transition";
import { SectionLabel } from "../Bits";

type NodeItem = {
  id: string;
  left?: string;
  right: string;
  pill: string;
  tilt: number;
  align: "right" | "left";
  topPct: number;
  icon: React.ReactNode;
};

// Winding S-curve with two playful loop-de-loops (1200 × 1560 coordinate space)
const PATH_D =
  "M 920 56 " +
  "C 920 155, 760 175, 760 270 " +
  "C 760 365, 1020 355, 1020 455 " +
  "C 1020 535, 915 545, 895 480 " +
  "C 875 415, 970 390, 890 485 " +
  "C 790 605, 340 535, 340 655 " +
  "C 340 785, 840 835, 840 995 " +
  "C 840 1125, 225 1075, 210 1175 " +
  "C 198 1255, 305 1265, 315 1195 " +
  "C 325 1135, 235 1125, 305 1215 " +
  "C 365 1290, 420 1285, 420 1365 " +
  "C 420 1445, 290 1455, 290 1510";

const nodes: NodeItem[] = [
  {
    id: "since",
    left: "SINCE",
    right: "2013",
    pill: "Over a decade serving Indian Chemical Industry.",
    tilt: -4,
    align: "right",
    topPct: 16.5,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M24 12 H40 M28 12 V24 L16 46 C14.5 49 16.6 52 20 52 H44 C47.4 52 49.5 49 48 46 L36 24 V12" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 40 H43" stroke="#8e8e8e" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="29" cy="45" r="2.2" fill="#8e8e8e" />
        <circle cx="36" cy="44" r="1.8" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: "families",
    right: "FAMILIES",
    pill: "Solvents, Glycols, Confectionery Grade & Allied Industrial Chemicals.",
    tilt: 3.5,
    align: "left",
    topPct: 41.5,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <polygon points="32,8 43,14.5 43,27.5 32,34 21,27.5 21,14.5" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="20,30 31,36.5 31,49.5 20,56 9,49.5 9,36.5" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="44,30 55,36.5 55,49.5 44,56 33,49.5 33,36.5" stroke="#8e8e8e" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "grades",
    right: "GRADES",
    pill: "MEG, DEG, TEG, Liquid Glucose & Maize Starch in regular supply.",
    tilt: -3.5,
    align: "right",
    topPct: 63.5,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 10 C32 10 15 31 15 41.5 C15 50.6 22.6 58 32 58 C41.4 58 49 50.6 49 41.5 C49 31 32 10 32 10 Z" stroke="#ffffff" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M24 41 C24 45.5 27.6 49 32 49" stroke="#8e8e8e" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "formats",
    right: "FORMATS",
    pill: "Supplied in bulk tankers or packed in intact HDPE drums and IBCs to suit the plant’s intake requirements.",
    tilt: 3.5,
    align: "left",
    topPct: 86.5,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="17" y="10" width="30" height="44" rx="5" stroke="#ffffff" strokeWidth="3.2" />
        <path d="M17 22 H47 M17 42 H47" stroke="#ffffff" strokeWidth="3" />
        <path d="M26 32 H38" stroke="#8e8e8e" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
    ),
  },
];

/** Track record: two26.studio-inspired scroll-drawn winding SVG path with word-split icon & pill reveals. */
export default function TrackRecord() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);

  useReadyAnim(() => {
    const canvas = canvasRef.current;
    const activePath = activePathRef.current;
    if (!canvas) return;

    const nodeEls = gsap.utils.toArray<HTMLElement>(".tr26-node", canvas);

    if (prefersReducedMotion()) {
      if (activePath) {
        activePath.style.strokeDasharray = "none";
        activePath.style.strokeDashoffset = "0";
      }
      nodeEls.forEach((el) => el.classList.add("is-open"));
      return;
    }

    // 1. Scroll-scrubbed SVG path draw from top cap to bottom cap
    if (activePath) {
      const len = activePath.getTotalLength();
      gsap.set(activePath, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(activePath, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: canvas,
          start: "top 68%",
          end: "bottom 72%",
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });
    }

    // 2. Per-node word-split + icon pop + tilted pill reveal as the drawn line reaches each node
    nodeEls.forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 66%",
        onEnter: () => el.classList.add("is-open"),
        onLeaveBack: () => el.classList.remove("is-open"),
      });
    });
  }, sectionRef);

  return (
    <section ref={sectionRef} className="section tr26-sec">
      <div className="wrap">
        <div className="grid12 sec-head tr26-head">
          <SectionLabel n="03" className="c-1-3">
            Track record
          </SectionLabel>
          <SplitReveal as="h2" className="t-h2 c-4-9">
            A Mumbai partner, <em>built on trust.</em>
          </SplitReveal>
        </div>

        <div ref={canvasRef} className="tr26-canvas">
          {/* Winding S-curve SVG track + scroll-drawn active gold line */}
          <svg
            className="tr26-svg"
            viewBox="0 0 1200 1560"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Faint background path track */}
            <path
              d={PATH_D}
              fill="none"
              stroke="rgba(245, 198, 44, 0.16)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Active scroll-drawn path */}
            <path
              ref={activePathRef}
              d={PATH_D}
              fill="none"
              stroke="#f5c62c"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Start cap coin */}
            <g transform="translate(920 56)">
              <circle cx="4" cy="5" r="22" fill="#d90404" />
              <circle cx="0" cy="0" r="22" fill="#f5c62c" />
              <circle cx="0" cy="0" r="7" fill="#0b0b0b" />
            </g>
            {/* End cap coin */}
            <g transform="translate(290 1510)">
              <circle cx="4" cy="5" r="22" fill="#d90404" />
              <circle cx="0" cy="0" r="22" fill="#f5c62c" />
              <circle cx="0" cy="0" r="7" fill="#0b0b0b" />
            </g>
          </svg>

          {/* 4 alternating word-split nodes along the curve */}
          {nodes.map((node) => (
            <div
              key={node.id}
              className={`tr26-node tr26-node--${node.align}`}
              style={{ ["--top" as string]: `${node.topPct}%`, ["--tilt" as string]: `${node.tilt}deg` }}
            >
              <div className="tr26-words">
                {node.left && <span className="tr26-word tr26-word--l">{node.left}</span>}
                <span className="tr26-slot" aria-hidden="true">
                  <span className="tr26-badge">{node.icon}</span>
                </span>
                <span className="tr26-word tr26-word--r">{node.right}</span>
              </div>
              <p className="tr26-pill">{node.pill}</p>
            </div>
          ))}
        </div>

        <Reveal className="grid12 tr26-foot">
          <p className="t-lead c-4-5" data-stagger>
            Purity is not a slogan here — it is the filter for every sourcing, packing and delivery decision.
          </p>
          <div className="tr26-cta c-9-4" data-stagger>
            <TLink href="/why-us" className="btn btn-gold">
              <span>Why buyers stay</span>
            </TLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
