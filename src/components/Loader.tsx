"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/lib/site";
import HexLogo from "./HexLogo";
import BrandName from "./BrandName";

const WAVE =
  "M0 6 Q12.5 0 25 6 T50 6 T75 6 T100 6 T125 6 T150 6 T175 6 T200 6 L200 120 L0 120 Z";

/** The logo's hexagon silhouette fills with liquid gold 0→100, then the real logo resolves. */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const liquid = useRef<SVGGElement>(null);
  const wave = useRef<SVGPathElement>(null);
  const real = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("is-loading")) {
      setGone(true);
      return;
    }
    const st = { v: 0 };
    const waveTween = gsap.to(wave.current, { x: -50, duration: 1.1, ease: "none", repeat: -1 });
    const tl = gsap.timeline({
      onComplete: () => {
        waveTween.kill();
        setGone(true);
      },
    });
    tl.to(st, {
      v: 100,
      duration: 2.4,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(st.v)).padStart(3, "0");
        liquid.current?.setAttribute("transform", `translate(0 ${100 - st.v * 1.08})`);
      },
    })
      .fromTo(real.current, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power2.out" })
      .add(() => {
        try {
          sessionStorage.setItem("dsc-loaded", "1");
        } catch {}
        html.classList.remove("is-loading");
        window.dispatchEvent(new Event("dsc:loaded"));
      }, "+=0.25")
      .to(root.current, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "<");
    return () => {
      tl.kill();
      waveTween.kill();
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="loader" aria-hidden="true">
      <div className="loader-logo">
        <div className="loader-mask loader-mask-base" />
        <div className="loader-mask">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <g ref={liquid} transform="translate(0 100)">
              <path ref={wave} d={WAVE} fill="#ffffff" />
            </g>
          </svg>
        </div>
        <div ref={real} className="loader-real">
          <HexLogo size={220} priority />
        </div>
      </div>
      <div className="loader-meta mono">
        <BrandName />
        <span>{site.descriptor}</span>
      </div>
      <span ref={count} className="loader-count">
        000
      </span>
    </div>
  );
}
