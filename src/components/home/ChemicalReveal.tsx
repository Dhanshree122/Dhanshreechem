"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";

const STATEMENT =
  "A focused portfolio for buyers who cannot afford delay. From mono ethylene glycol to liquid glucose, we connect reliable supply with clear communication — the foundation of long-term chemical trade.";

// Organic brush paths from Fountain-Launch-Hero-V2 (709 × 1012 turned sideways to 1012 × 709)
const PAINT_D =
  "M25.002 153.857C25.002 153.857 151.002 -28.0122 236.002 40.3572C351.002 132.857 -86.2292 534.598 62.5019 617.857C173.257 679.857 466.502 -70.1428 646.002 40.3572C889.446 190.221 -74.3269 862.107 151.002 983.857C337.002 1084.36 526.502 453.148 665.002 551.357C803.502 649.566 415.502 926.187 501.002 983.857C586.502 1041.53 703.002 794.357 703.002 794.357";
const MASK_D =
  "M25.007 729.507C25.007 729.507 136.507 1065.7 290.007 969.007C506.711 832.495 -164.765 175.16 89.5069 44.5066C315.057 -71.3883 462.507 559.507 615.507 515.007C768.507 470.507 615.507 25.0068 615.507 25.0068";
const BRUSH_W = 1520;

const inOut = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

/**
 * Fountain-Launch-Hero-V2 inspired liquid brush reveal:
 * Organic sweeping Gold & Crimson Red brush strokes flood through the statement
 * left-to-right, followed smoothly by a wider reveal stroke wiping in solid black ink.
 */
export default function ChemicalReveal({
  className = "",
  text = STATEMENT,
  tone = "paper",
}: {
  className?: string;
  text?: string;
  tone?: "paper" | "dark";
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const goldPathRef = useRef<SVGPathElement>(null);
  const redPathRef = useRef<SVGPathElement>(null);
  const inkPathRef = useRef<SVGPathElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [done, setDone] = useState(false);

  // Measure the exact statement box so SVG foreignObject layers match to the pixel
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setSize({ w: Math.ceil(r.width), h: Math.ceil(r.height) });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useReadyAnim(() => {
    const el = wrapRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      setDone(true);
      return;
    }

    const goldP = goldPathRef.current;
    const redP = redPathRef.current;
    const inkP = inkPathRef.current;
    if (!goldP || !redP || !inkP) return;

    const gl = goldP.getTotalLength() || 4500;
    const rl = redP.getTotalLength() || 4500;
    const il = inkP.getTotalLength() || 2800;

    const applyStroke = (path: SVGPathElement, len: number, q: number) => {
      path.style.strokeDasharray = `${q * len} ${len * 2}`;
      path.style.strokeDashoffset = String(-(1 - q) * len);
      path.style.strokeWidth = String(q * BRUSH_W);
    };

    const reset = () => {
      applyStroke(goldP, gl, 0);
      applyStroke(redP, rl, 0);
      applyStroke(inkP, il, 0);
    };
    reset();

    let raf = 0;
    let playing = false;
    let startTs = 0;
    const TOTAL_SECONDS = 2.45; // slow, lush, smooth liquid brush sweep

    const tick = (now: number) => {
      if (!playing) return;
      const elapsed = (now - startTs) / 1000;
      const p = Math.min(1, elapsed / TOTAL_SECONDS);
      const T = p * 1.65;

      // Stage 1: Gold brush leads, Crimson Red trails closely, Black ink wipes clean behind
      applyStroke(goldP, gl, inOut(T / 0.95));
      applyStroke(redP, rl, inOut((T - 0.16) / 0.98));
      applyStroke(inkP, il, inOut((T - 0.42) / 1.18));

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        playing = false;
        setDone(true);
      }
    };

    const play = () => {
      if (playing) return;
      setDone(false);
      playing = true;
      startTs = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 76%",
      onEnter: () => play(),
      onLeaveBack: () => {
        playing = false;
        cancelAnimationFrame(raf);
        setDone(false);
        reset();
      },
    });

    return () => {
      playing = false;
      cancelAnimationFrame(raf);
      st.kill();
    };
  }, wrapRef);

  const sc = size.w && size.h ? Math.max(size.w / 1012, size.h / 709) : 1;
  const tx = (size.w - 1012 * sc) / 2;
  const ty = (size.h - 709 * sc) / 2;
  const groupTransform = `translate(${tx} ${ty}) scale(${sc})`;

  return (
    <div ref={wrapRef} className={`crev-wrap crev-wrap--${tone} ${className}`}>
      {/* Base layer: subtle ghost ink before brush passes, solid ink once finished */}
      <p className={`crev-base${done ? " is-done" : ""}`}>{text}</p>

      {/* Fountain-V2 liquid brush SVG mask layers */}
      <svg
        className="crev-svg"
        width={size.w || 1}
        height={size.h || 1}
        viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
        style={{ opacity: size.w ? 1 : 0 }}
        aria-hidden="true"
      >
        <defs>
          <mask
            id="crev-gold-mask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={size.w || 1}
            height={size.h || 1}
          >
            <g transform={groupTransform}>
              <path
                ref={goldPathRef}
                d={PAINT_D}
                transform="matrix(0 1 1 0 0 0)"
                fill="none"
                stroke="#fff"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ strokeWidth: 0 }}
              />
            </g>
          </mask>

          <mask
            id="crev-red-mask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={size.w || 1}
            height={size.h || 1}
          >
            <g transform={groupTransform}>
              <path
                ref={redPathRef}
                d={PAINT_D}
                transform="matrix(0 1 1 0 0 0)"
                fill="none"
                stroke="#fff"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ strokeWidth: 0 }}
              />
            </g>
          </mask>

          <mask
            id="crev-ink-mask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={size.w || 1}
            height={size.h || 1}
          >
            <g transform={groupTransform}>
              <path
                ref={inkPathRef}
                d={MASK_D}
                transform="matrix(0 1 1 0 0 0)"
                fill="none"
                stroke="#fff"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ strokeWidth: 0 }}
              />
            </g>
          </mask>
        </defs>

        {/* Layer 1: Logo Gold liquid paint inside glyphs */}
        <foreignObject x="0" y="0" width={size.w || 1} height={size.h || 1} mask="url(#crev-gold-mask)">
          <p className="crev-layer crev-layer--gold">{text}</p>
        </foreignObject>

        {/* Layer 2: Logo Crimson Red liquid paint trailing behind */}
        <foreignObject x="0" y="0" width={size.w || 1} height={size.h || 1} mask="url(#crev-red-mask)">
          <p className="crev-layer crev-layer--red">{text}</p>
        </foreignObject>

        {/* Layer 3: Final crisp ink wipe */}
        <foreignObject x="0" y="0" width={size.w || 1} height={size.h || 1} mask="url(#crev-ink-mask)">
          <p className="crev-layer crev-layer--ink">{text}</p>
        </foreignObject>
      </svg>
    </div>
  );
}
