"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/lib/gsap";

export type OverviewItem = {
  n: string;
  tag: string;
  image: string;
  title: string;
  body: string;
};

// Organic liquid brush paths from Fountain-Launch-Hero-V2
const PAINT_D =
  "M25.002 153.857C25.002 153.857 151.002 -28.0122 236.002 40.3572C351.002 132.857 -86.2292 534.598 62.5019 617.857C173.257 679.857 466.502 -70.1428 646.002 40.3572C889.446 190.221 -74.3269 862.107 151.002 983.857C337.002 1084.36 526.502 453.148 665.002 551.357C803.502 649.566 415.502 926.187 501.002 983.857C586.502 1041.53 703.002 794.357 703.002 794.357";
const MASK_D =
  "M25.007 729.507C25.007 729.507 136.507 1065.7 290.007 969.007C506.711 832.495 -164.765 175.16 89.5069 44.5066C315.057 -71.3883 462.507 559.507 615.507 515.007C768.507 470.507 615.507 25.0068 615.507 25.0068";
const BRUSH_W = 1480;

const inOut = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

function BrushOverviewCard({ item }: { item: OverviewItem }) {
  const cardRef = useRef<HTMLElement>(null);
  const goldRef = useRef<SVGPathElement>(null);
  const redRef = useRef<SVGPathElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hovered, setHovered] = useState(false);

  const animRef = useRef({ raf: 0, p: 0, target: 0, prev: 0 });

  useEffect(() => {
    const el = cardRef.current;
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

  useEffect(() => {
    const anim = animRef.current;
    return () => cancelAnimationFrame(anim.raf);
  }, []);

  const applyFrame = (p: number) => {
    const g = goldRef.current;
    const r = redRef.current;
    const f = fillRef.current;
    if (!g || !r || !f) return;

    const gl = g.getTotalLength() || 4500;
    const rl = r.getTotalLength() || 4500;
    const fl = f.getTotalLength() || 2800;

    const setStroke = (el: SVGPathElement, len: number, q: number) => {
      el.style.strokeDasharray = `${q * len} ${len * 2}`;
      el.style.strokeDashoffset = String(-(1 - q) * len);
      el.style.strokeWidth = String(q * BRUSH_W);
    };

    const T = p * 1.6;
    setStroke(g, gl, inOut(T / 0.92));
    setStroke(r, rl, inOut((T - 0.14) / 0.95));
    setStroke(f, fl, inOut((T - 0.34) / 1.18));
  };

  const animateTo = (target: number) => {
    setHovered(target === 1);
    if (prefersReducedMotion()) {
      animRef.current.p = target;
      applyFrame(target);
      return;
    }

    const st = animRef.current;
    st.target = target;
    if (st.raf) return;

    st.prev = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - st.prev) / 1000, 0.05);
      st.prev = now;
      const dir = st.target > st.p ? 1 : -1;
      const step = dt / (dir === 1 ? 2.1 : 1.6);
      st.p = dir === 1 ? Math.min(st.target, st.p + step) : Math.max(st.target, st.p - step);
      applyFrame(st.p);

      if (Math.abs(st.p - st.target) > 0.001) {
        st.raf = requestAnimationFrame(tick);
      } else {
        st.p = st.target;
        applyFrame(st.p);
        st.raf = 0;
      }
    };

    st.raf = requestAnimationFrame(tick);
  };

  const sc = size.w && size.h ? Math.max(size.w / 709, size.h / 1012) : 1;
  const tx = (size.w - 709 * sc) / 2;
  const ty = (size.h - 1012 * sc) / 2;
  const groupTransform = `translate(${tx} ${ty}) scale(${sc})`;

  return (
    <article
      ref={cardRef}
      className={`overview-card rounded-xl${hovered ? " is-brushed" : ""}`}
      onMouseEnter={() => animateTo(1)}
      onMouseLeave={() => animateTo(0)}
      data-stagger
    >
      <Image
        src={item.image}
        alt={item.title}
        fill
        sizes="(max-width: 900px) 94vw, 31vw"
        className="overview-bg"
      />
      <div className="overview-shade" aria-hidden="true" />

      {/* Fountain-V2 liquid brush SVG hover layer */}
      <svg
        className="overview-brush-svg"
        width={size.w || 1}
        height={size.h || 1}
        viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
        aria-hidden="true"
      >
        <g transform={groupTransform}>
          <path
            ref={goldRef}
            d={PAINT_D}
            fill="none"
            stroke="#f5c62c"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeWidth: 0 }}
          />
          <path
            ref={redRef}
            d={PAINT_D}
            fill="none"
            stroke="#d90404"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeWidth: 0 }}
          />
          <path
            ref={fillRef}
            d={MASK_D}
            fill="none"
            stroke="#f5c62c"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeWidth: 0 }}
          />
        </g>
      </svg>

      <div className="overview-top">
        <span className="overview-n mono">{item.n}</span>
        <span className="overview-tag mono">{item.tag}</span>
      </div>
      <div className="overview-copy">
        <h3 className="overview-title">{item.title}</h3>
        <p className="overview-body">{item.body}</p>
      </div>
    </article>
  );
}

export default function OverviewCards({ items }: { items: OverviewItem[] }) {
  return (
    <div className="overview-grid">
      {items.map((item) => (
        <BrushOverviewCard key={item.n} item={item} />
      ))}
    </div>
  );
}
