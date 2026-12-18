"use client";

import { useEffect, useId, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

const DEFAULT_ITEMS = [
  "MONO ETHYLENE GLYCOL",
  "PURITY YOU TRUST",
  "DI ETHYLENE GLYCOL",
  "SINCE 2013",
  "TRI ETHYLENE GLYCOL",
  "LIQUID GLUCOSE",
  "MAIZE STARCH",
  "BULK & HDPE DRUM",
];

// Center serpentine ribbon path (dead-centered at x=800, y=210 in 1600×420 viewBox)
const RIBBON_D =
  "M 570 210 A 46 46 0 0 0 616 164 L 616 136 A 46 46 0 0 1 708 136 L 708 326 A 46 46 0 0 0 800 326 L 800 84 A 46 46 0 0 1 892 84 L 892 318 A 46 46 0 0 0 984 318 L 984 256 A 46 46 0 0 1 1030 210";

// Full continuous centerline path: straight left -> serpentine center -> straight right
const FULL_D = `M -900 210 L 570 210 A 46 46 0 0 0 616 164 L 616 136 A 46 46 0 0 1 708 136 L 708 326 A 46 46 0 0 0 800 326 L 800 84 A 46 46 0 0 1 892 84 L 892 318 A 46 46 0 0 0 984 318 L 984 256 A 46 46 0 0 1 1030 210 L 2600 210`;

const REPEATS = 5;

export default function WaveMarquee({
  items = DEFAULT_ITEMS,
  tone = "paper",
}: {
  items?: string[];
  tone?: "paper" | "dark";
}) {
  const uid = useId().replace(/:/g, "");
  const pathId = `wm-path-${uid}`;
  const maskId = `wm-mask-${uid}`;

  const wrapRef = useRef<HTMLDivElement>(null);
  const tpDarkRef = useRef<SVGTextPathElement>(null);
  const tpGoldRef = useRef<SVGTextPathElement>(null);
  const measureRef = useRef<SVGTextElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const tpDark = tpDarkRef.current;
    const tpGold = tpGoldRef.current;
    if (!wrap || !tpDark || !tpGold) return;

    if (prefersReducedMotion()) return;

    let unitLen = 1400;
    const updateMeasure = () => {
      if (measureRef.current) {
        const len = measureRef.current.getComputedTextLength();
        if (len > 100) unitLen = len;
      }
    };
    document.fonts.ready.then(updateMeasure);
    updateMeasure();

    let raf = 0;
    let offset = 0;
    let prev = performance.now();
    let visible = true;
    const SPEED = 64; // px/sec — calm, readable, continuous flow

    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      offset = (offset + SPEED * dt) % unitLen;
      const val = `${-offset.toFixed(2)}px`;
      tpDark.setAttribute("startOffset", val);
      tpGold.setAttribute("startOffset", val);
      if (visible) raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf) return;
      prev = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);
    start();

    return () => {
      stop();
      io.disconnect();
    };
  }, [items]);

  const renderPhrase = (keyPrefix: string) =>
    items.map((item, i) => (
      <tspan key={`${keyPrefix}-${i}`}>
        {item}
        <tspan className="wm-dot">{"  •  "}</tspan>
      </tspan>
    ));

  const repeatedPhrases = Array.from({ length: REPEATS }, (_, r) => renderPhrase(`r${r}`));

  return (
    <div ref={wrapRef} className={`wmarquee wmarquee--${tone}`} aria-label={items.join(", ")}>
      <span className="sr-only">{items.join(", ")}</span>
      <svg
        className="wmarquee-svg"
        viewBox="0 -24 1600 468"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <path id={pathId} d={FULL_D} fill="none" />
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="-24" width="1600" height="468">
            <rect x="0" y="-24" width="1600" height="468" fill="#000" />
            <path
              d={RIBBON_D}
              fill="none"
              stroke="#fff"
              strokeWidth="58"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>

        {/* Offscreen single-unit measurement text for seamless loop modulo */}
        <text ref={measureRef} className="wm-text" x="-9999" y="-9999" opacity="0">
          {renderPhrase("m")}
        </text>

        {/* Layer 1: Text outside the center ribbon */}
        <text className={`wm-text ${tone === "dark" ? "wm-text--paper" : "wm-text--dark"}`} dy="0.34em">
          <textPath ref={tpDarkRef} href={`#${pathId}`} startOffset="0px">
            {repeatedPhrases}
          </textPath>
        </text>

        {/* Center thick serpentine waveform ribbon */}
        <path
          d={RIBBON_D}
          fill="none"
          stroke={tone === "dark" ? "#ffffff" : "#0b0b0b"}
          strokeWidth="58"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Layer 2: Text masked strictly inside the serpentine ribbon */}
        <g mask={`url(#${maskId})`}>
          <text className={`wm-text ${tone === "dark" ? "wm-text--dark" : "wm-text--gold"}`} dy="0.34em">
            <textPath ref={tpGoldRef} href={`#${pathId}`} startOffset="0px">
              {repeatedPhrases}
            </textPath>
          </text>
        </g>
      </svg>
    </div>
  );
}
