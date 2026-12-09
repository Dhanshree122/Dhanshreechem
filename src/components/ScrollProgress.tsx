"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getLenis } from "./SmoothScroll";

/*
 * Scroll gauge as a live chemical reaction: a test tube on the right edge fills from the bottom as you
 * scroll. The reagent shifts from pale gold to deep red as the page "reacts", bubbles rise and pop at a
 * wobbling surface, scrolling fast makes it fizz and fume, and every quarter of the page flashes.
 */

const W = 34; // canvas size in css px
const H = 260;
const TX = 8; // tube inner left
const TW = 18; // tube inner width
const TOP = 54; // tube mouth (space above is for fumes)
const BOT = H - 10; // lowest point of the round bottom
const R = TW / 2;

type Bubble = { x: number; y: number; r: number; vy: number; ph: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number };
type Fume = { x: number; y: number; r: number; vy: number; life: number };

const GOLD = [245, 198, 44];
const ORANGE = [229, 122, 8];
const RED = [217, 4, 4];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function tubePath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(TX, TOP);
  ctx.lineTo(TX, BOT - R);
  ctx.arc(TX + R, BOT - R, R, Math.PI, 0, true);
  ctx.lineTo(TX + TW, TOP);
  ctx.closePath();
}

export default function ScrollProgress() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const topBtnRef = useRef<HTMLButtonElement>(null);
  const agitate = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let target = 0; // scroll progress 0..1
    let level = 0; // eased liquid level
    let lastY = window.scrollY;
    let vel = 0; // eased scroll speed 0..1
    let flash = 0;
    let quarter = -1;
    let t = 0;
    let last = performance.now();
    let raf = 0;
    let onLight = false;
    const bubbles: Bubble[] = [];
    const sparks: Spark[] = [];
    const fumes: Fume[] = [];

    const readScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      target = Math.min(1, Math.max(0, y / max));
      vel = Math.min(1, Math.max(vel, Math.abs(y - lastY) / 50));
      lastY = y;
      if (pctRef.current) pctRef.current.textContent = `${String(Math.round(target * 100)).padStart(2, "0")}%`;
      topBtnRef.current?.classList.toggle("is-visible", target > 0.14);
      const q = Math.floor(target * 4.0001);
      if (quarter !== -1 && q > quarter) flash = 1; // reaction milestone
      quarter = q;
    };

    // which colour is behind the tube decides the glass and label ink
    const sampleBackdrop = () => {
      const r = canvas.getBoundingClientRect();
      let el = document.elementFromPoint(Math.max(0, r.left - 20), r.top + r.height / 2) as HTMLElement | null;
      let lum = 0;
      while (el && el !== document.documentElement) {
        const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
        if (m && (m[4] === undefined || parseFloat(m[4]) > 0.4)) {
          lum = (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
          break;
        }
        el = el.parentElement;
      }
      onLight = lum > 0.55;
      root.classList.toggle("is-on-light", onLight);
    };

    const surfaceAt = (x: number, lv: number, amp: number) =>
      lv + Math.sin(x * 0.55 + t * 3.2) * amp + Math.sin(x * 1.3 - t * 4.1) * amp * 0.45;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      level += (target - level) * Math.min(1, dt * 6);
      vel *= Math.pow(0.12, dt); // fizz settles in about a second
      flash *= Math.pow(0.08, dt);
      const stir = Math.min(1, vel + agitate.current);
      agitate.current *= Math.pow(0.2, dt);

      // liquid height: always a little reagent in the bottom
      const fillH = (BOT - TOP - 6) * (0.06 + 0.94 * level);
      const lv = BOT - fillH;
      const amp = reduce ? 0 : 0.6 + stir * 2.4;

      // reaction colour: pale gold → orange → red as the page is read
      const top = level < 0.5 ? mix(GOLD, ORANGE, smooth(0.15, 0.5, level)) : mix(ORANGE, RED, smooth(0.5, 1, level));
      const deep = mix(top, [90, 10, 0], 0.35);

      // spawn bubbles: a slow trickle at rest, a boil while scrolling
      if (!reduce) {
        const rate = 1.2 + stir * 70;
        let n = rate * dt;
        while (n > 0) {
          if (Math.random() < n) {
            bubbles.push({
              x: TX + 3 + Math.random() * (TW - 6),
              y: BOT - 3 - Math.random() * 6,
              r: 0.8 + Math.random() * (1.2 + stir * 1.6),
              vy: 18 + Math.random() * 30 + stir * 40,
              ph: Math.random() * 6.28,
            });
          }
          n -= 1;
        }
        // fumes rise from the mouth when the reaction is vigorous
        if (stir > 0.25 && Math.random() < stir * dt * 18) {
          fumes.push({ x: TX + TW / 2 + (Math.random() - 0.5) * 6, y: TOP - 2, r: 2 + Math.random() * 2, vy: 14 + Math.random() * 16, life: 1 });
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // glow behind the tube (stronger on milestones)
      const glow = 0.18 + flash * 0.55 + stir * 0.15;
      const g0 = ctx.createRadialGradient(TX + TW / 2, lv, 2, TX + TW / 2, lv, 26);
      g0.addColorStop(0, rgba(top, glow));
      g0.addColorStop(1, rgba(top, 0));
      ctx.fillStyle = g0;
      ctx.fillRect(0, 0, W, H);

      // glass body
      tubePath(ctx);
      ctx.fillStyle = onLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.06)";
      ctx.fill();

      // liquid (clipped to the tube)
      ctx.save();
      tubePath(ctx);
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(TX - 2, BOT + 2);
      for (let x = TX - 2; x <= TX + TW + 2; x += 1) ctx.lineTo(x, surfaceAt(x, lv, amp));
      ctx.lineTo(TX + TW + 2, BOT + 2);
      ctx.closePath();
      const lg = ctx.createLinearGradient(0, lv, 0, BOT);
      lg.addColorStop(0, rgba(mix(top, [255, 240, 190], 0.35)));
      lg.addColorStop(0.18, rgba(top));
      lg.addColorStop(1, rgba(deep));
      ctx.fillStyle = lg;
      ctx.fill();

      // bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= b.vy * dt;
        b.x += Math.sin(t * 6 + b.ph) * 6 * dt;
        b.x = Math.min(TX + TW - 2, Math.max(TX + 2, b.x));
        const s = surfaceAt(b.x, lv, amp);
        if (b.y - b.r <= s) {
          // pop: a few droplets jump out of the surface
          if (!reduce && Math.random() < 0.5 + stir * 0.5) {
            for (let k = 0; k < 2 + Math.round(stir * 2); k++) {
              sparks.push({ x: b.x, y: s, vx: (Math.random() - 0.5) * 30, vy: -(25 + Math.random() * 45 * (0.4 + stir)), life: 1 });
            }
          }
          bubbles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,250,225,0.28)";
        ctx.fill();
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.stroke();
      }

      // bright meniscus along the surface
      ctx.beginPath();
      for (let x = TX; x <= TX + TW; x += 1) {
        const y = surfaceAt(x, lv, amp);
        if (x === TX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(255,248,215,0.9)";
      ctx.stroke();
      ctx.restore();

      // droplets thrown up from the surface (fall back under gravity)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.vy += 160 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 1.8;
        if (p.life <= 0 || p.y > surfaceAt(p.x, lv, amp)) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 0.9, 0, Math.PI * 2);
        ctx.fillStyle = rgba(mix(top, [255, 255, 255], 0.4), Math.max(0, p.life));
        ctx.fill();
      }

      // fumes drifting out of the mouth
      for (let i = fumes.length - 1; i >= 0; i--) {
        const f = fumes[i];
        f.y -= f.vy * dt;
        f.x += Math.sin(t * 2 + f.r) * 4 * dt;
        f.r += 6 * dt;
        f.life -= dt * 0.9;
        if (f.life <= 0) {
          fumes.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = onLight ? `rgba(60,40,30,${f.life * 0.12})` : `rgba(255,236,200,${f.life * 0.14})`;
        ctx.fill();
      }

      // glass reflections (left streak, faint right) and the lip at the mouth
      const ref = ctx.createLinearGradient(0, TOP, 0, BOT);
      ref.addColorStop(0, "rgba(255,255,255,0.55)");
      ref.addColorStop(0.6, "rgba(255,255,255,0.18)");
      ref.addColorStop(1, "rgba(255,255,255,0.4)");
      ctx.fillStyle = ref;
      ctx.fillRect(TX + 2, TOP + 6, 1.4, BOT - TOP - 18);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(TX + TW - 3, TOP + 10, 1, BOT - TOP - 30);
      ctx.beginPath();
      ctx.roundRect(TX - 2.5, TOP - 2.5, TW + 5, 4, 2);
      ctx.fillStyle = onLight ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.35)";
      ctx.fill();

      // graduation marks on the glass
      ctx.fillStyle = onLight ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.35)";
      for (let k = 1; k < 10; k++) {
        const y = BOT - R - ((BOT - R - TOP - 8) * k) / 10;
        ctx.fillRect(TX + TW - (k % 5 === 0 ? 7 : 4), y, k % 5 === 0 ? 7 : 4, 0.8);
      }
    };

    const onScroll = () => {
      readScroll();
      sampleBackdrop();
    };
    readScroll();
    level = target;
    sampleBackdrop();
    raf = requestAnimationFrame(draw);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const jumpTo = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tubeTop = rect.top + (TOP / H) * rect.height;
    const tubeBot = rect.top + (BOT / H) * rect.height;
    // the tube fills from the bottom, so the bottom is the top of the page
    const ratio = Math.min(1, Math.max(0, (tubeBot - e.clientY) / (tubeBot - tubeTop)));
    const targetY = ratio * Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    agitate.current = 1;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(targetY, { duration: 1.1 });
    else window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const scrollTop = () => {
    agitate.current = 1;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.3 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <aside ref={rootRef} className="sprog" aria-label="Scroll progress">
      <canvas
        ref={canvasRef}
        className="sprog-tube-canvas"
        style={{ width: W, height: H }}
        onClick={jumpTo}
        onPointerEnter={() => (agitate.current = Math.max(agitate.current, 0.6))}
        role="presentation"
        title="Click to jump"
      />
      <span ref={pctRef} className="sprog-pct mono">
        00%
      </span>
      <button ref={topBtnRef} type="button" className="sprog-top" onClick={scrollTop} aria-label="Back to top" title="Back to top">
        <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M6 10V2M3 5l3-3 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </aside>
  );
}
