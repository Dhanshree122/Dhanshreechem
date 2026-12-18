"use client";

/**
 * Adapted from the Heavy UI "Fieldwork Studio Hero" (SPDX-License-Identifier: Apache-2.0).
 * Fluid-mask reveal: moving the pointer splats dye and velocity into a GPU Navier–Stokes
 * solver; the trail reveals black ink through the white field, and flows across the giant word.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { whenReady } from "@/lib/gsap";
import { site } from "@/lib/site";
import { getLenis } from "../SmoothScroll";
import { TLink } from "../Transition";

const QUAD_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const SPLAT_FRAG = `
precision highp float;
uniform sampler2D uTarget;
uniform float uAspectRatio;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;
varying vec2 vUv;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspectRatio;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat, 1.0);
}
`;

const ADVECTION_FRAG = `
precision highp float;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
varying vec2 vUv;
vec4 bilerp(sampler2D sam, vec2 uv, vec2 tsize) {
  vec2 st = uv / tsize - 0.5;
  vec2 iuv = floor(st);
  vec2 fuv = fract(st);
  vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
  vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
  vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
  vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
  return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
}
void main() {
  vec2 coord = vUv - uDt * texture2D(uVelocity, vUv).xy * uTexelSize;
  gl_FragColor = uDissipation * bilerp(uSource, coord, uTexelSize);
}
`;

const DIVERGENCE_FRAG = `
precision highp float;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;
void main() {
  float L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}
`;

const PRESSURE_FRAG = `
precision highp float;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
varying vec2 vUv;
void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUB_FRAG = `
precision highp float;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;
void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B) * 0.5;
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const MASK_REVEAL_FRAG = `
precision highp float;
uniform sampler2D uDye;
uniform vec3 uBaseColor;
uniform vec3 uRevealColor;
uniform float uRevealSize;
uniform float uEdgeSoftness;
uniform float uEdgeWidth;
uniform sampler2D uText;
uniform float uTextOn;
uniform vec3 uInk;
varying vec2 vUv;
void main() {
  float dye = texture2D(uDye, vUv).r;
  float raw  = dye * uRevealSize;
  float mask = clamp(smoothstep(uEdgeSoftness, uEdgeSoftness + uEdgeWidth, raw), 0.0, 1.0);
  float edge = smoothstep(uEdgeSoftness - 0.05, uEdgeSoftness, raw) * (1.0 - smoothstep(uEdgeSoftness, uEdgeSoftness + 0.05, raw));
  vec3 col = mix(uBaseColor, uRevealColor, mask) - vec3(0.04) * edge * 0.12;
  float txt = texture2D(uText, vUv).a * uTextOn;
  gl_FragColor = vec4(col * (1.0 - txt) + uInk * mask * txt, (1.0 - txt) + mask * txt);
}
`;

const BASE = "#FFFFFF"; // white field
const REVEAL = "#000000"; // black ink trail
const INK = "#FFFFFF"; // the word turns white where the black ink flows over it

const hexToVec3 = (hex: string) => {
  const num = parseInt(hex.replace("#", ""), 16);
  return new THREE.Vector3(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
};

const WORD = "PURITY";
const STATEMENT = "Glycols, Confectionery ingredients and Industrial Solvents — sourced ethically,";
const STATEMENT_HL = "delivered when promised.";
const SERVICES = [
  { label: "Glycols", href: "/products#glycols" },
  { label: "Confectionery inputs", href: "/products#confectionery" },
  { label: "Industrial chemicals", href: "/products#industrial" },
];
const SCROLL_LABEL = "Purity you trust ✦ Since 2013 ✦ Purity you trust ✦ ";

export default function FluidHero() {
  const heroRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [clock, setClock] = useState("");

  // live Mumbai time
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => setClock(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  // optical fit of the giant word across the full width; letters rise once the loader has gone
  useEffect(() => {
    const hero = heroRef.current;
    const w = wordRef.current;
    if (!hero || !w) return;
    const cancelReady = whenReady(() => hero.classList.add("ready"));
    const GAP_SHARE = 0.1;
    const OLD_TRACK = -5.5;
    const ctx = document.createElement("canvas").getContext("2d");
    const fit = () => {
      if (!ctx || !w.parentElement) return;
      const chars = Array.from(w.children) as HTMLElement[];
      const n = chars.length;
      ctx.font = `600 100px ${getComputedStyle(w).fontFamily}`;
      const m = Array.from(WORD).map((ch) => {
        const t = ctx.measureText(ch);
        return { adv: t.width, l: t.actualBoundingBoxLeft, r: t.actualBoundingBoxRight };
      });
      const padL = parseFloat(getComputedStyle(w.parentElement).paddingLeft);
      const avail = w.parentElement.clientWidth - padL * 2;
      const BLEED = 0.02;
      const pageW = w.parentElement.clientWidth;
      const span = pageW * (1 + 2 * BLEED);
      w.style.marginLeft = `${(-(padL + pageW * BLEED)).toFixed(1)}px`;
      const boxes = m.reduce((sum, g) => sum + g.adv + OLD_TRACK, 0);
      const base = Math.max(40, (100 * avail) / Math.max(1, boxes + 8 * n)) * 0.965;
      const spread = n > 1 ? (avail - (boxes * base) / 100) / (n - 1) : 0;
      let oldGap = 0;
      for (let i = 0; i < n - 1; i++) oldGap += ((m[i].adv + OLD_TRACK - m[i].r - m[i + 1].l) * base) / 100 + spread;
      oldGap /= Math.max(1, n - 1);
      const gap = Math.max(0, oldGap * GAP_SHARE);
      const ink = m.reduce((sum, g) => sum + g.l + g.r, 0);
      const fsz = ((span - gap * (n - 1)) * 100) / Math.max(1, ink);
      const k = fsz / 100;
      w.style.setProperty("--fs", `${fsz.toFixed(1)}px`);
      chars.forEach((c, i) => {
        const ml = i === 0 ? m[0].l * k : gap - (m[i - 1].adv - m[i - 1].r - m[i].l) * k;
        c.style.setProperty("--ml", `${ml.toFixed(1)}px`);
        c.style.setProperty("--mr", i === n - 1 ? `${(-(m[i].adv - m[i].r) * k).toFixed(1)}px` : "0px");
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (w.parentElement) ro.observe(w.parentElement);
    document.fonts?.ready.then(fit);
    return () => {
      cancelReady();
      ro.disconnect();
      hero.classList.remove("ready");
    };
  }, []);

  // GPU fluid simulation
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      renderer = null;
    }
    if (!renderer) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0, 0);

    const quadScene = new THREE.Scene();
    const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const settings = {
      simResolution: 256,
      dyeResolution: 512,
      velocityDissipation: 0.962,
      dyeDissipation: 0.984,
      pressureIterations: 20,
      splatRadius: 0.00035,
      splatForce: 5900,
      revealSize: 3.9,
      edgeSoftness: 0.45,
      edgeWidth: 0.04,
    };

    const createRT = (w: number, h: number, filter: THREE.MagnificationTextureFilter) =>
      new THREE.WebGLRenderTarget(w, h, {
        minFilter: filter,
        magFilter: filter,
        format: THREE.RGBAFormat,
        type: THREE.HalfFloatType,
        depthBuffer: false,
        stencilBuffer: false,
      });
    const createDoubleFBO = (w: number, h: number, filter: THREE.MagnificationTextureFilter) => ({
      read: createRT(w, h, filter),
      write: createRT(w, h, filter),
      swap() {
        const tmp = this.read;
        this.read = this.write;
        this.write = tmp;
      },
      dispose() {
        this.read.dispose();
        this.write.dispose();
      },
    });

    const simRes = settings.simResolution;
    const dyeRes = settings.dyeResolution;
    const velocityFBO = createDoubleFBO(simRes, simRes, THREE.LinearFilter);
    const pressureFBO = createDoubleFBO(simRes, simRes, THREE.NearestFilter);
    const dyeFBO = createDoubleFBO(dyeRes, dyeRes, THREE.LinearFilter);
    const divergenceRT = createRT(simRes, simRes, THREE.NearestFilter);
    const simTexelSize = new THREE.Vector2(1 / simRes, 1 / simRes);
    const dyeTexelSize = new THREE.Vector2(1 / dyeRes, 1 / dyeRes);

    const makePassMat = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({ vertexShader: QUAD_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });

    const splatMat = makePassMat(SPLAT_FRAG, {
      uTarget: { value: null },
      uAspectRatio: { value: 1 },
      uPoint: { value: new THREE.Vector2() },
      uColor: { value: new THREE.Vector3() },
      uRadius: { value: settings.splatRadius },
    });
    const advectionMat = makePassMat(ADVECTION_FRAG, {
      uVelocity: { value: null },
      uSource: { value: null },
      uTexelSize: { value: simTexelSize },
      uDt: { value: 1 },
      uDissipation: { value: settings.velocityDissipation },
    });
    const divergenceMat = makePassMat(DIVERGENCE_FRAG, { uVelocity: { value: null }, uTexelSize: { value: simTexelSize } });
    const pressureMat = makePassMat(PRESSURE_FRAG, {
      uPressure: { value: null },
      uDivergence: { value: null },
      uTexelSize: { value: simTexelSize },
    });
    const gradientSubMat = makePassMat(GRADIENT_SUB_FRAG, {
      uPressure: { value: null },
      uVelocity: { value: null },
      uTexelSize: { value: simTexelSize },
    });
    const maskRevealMat = makePassMat(MASK_REVEAL_FRAG, {
      uDye: { value: null },
      uBaseColor: { value: hexToVec3(BASE) },
      uRevealColor: { value: hexToVec3(REVEAL) },
      uRevealSize: { value: settings.revealSize },
      uEdgeSoftness: { value: settings.edgeSoftness },
      uEdgeWidth: { value: settings.edgeWidth },
      uText: { value: null },
      uTextOn: { value: 0 },
      uInk: { value: hexToVec3(INK) },
    });
    maskRevealMat.blending = THREE.NoBlending;

    const quadMesh = new THREE.Mesh(quadGeo, splatMat);
    quadScene.add(quadMesh);
    const renderPass = (mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) => {
      quadMesh.material = mat;
      renderer?.setRenderTarget(target);
      renderer?.render(quadScene, quadCamera);
    };

    // the giant word drawn into a texture at its exact place, so the fluid can flow over it
    const textCanvas = document.createElement("canvas");
    const tctx = textCanvas.getContext("2d");
    let textTex: THREE.CanvasTexture | null = null;
    const makeTex = () => {
      textTex?.dispose();
      textTex = new THREE.CanvasTexture(textCanvas);
      textTex.minFilter = THREE.LinearFilter;
      textTex.magFilter = THREE.LinearFilter;
      textTex.generateMipmaps = false;
      maskRevealMat.uniforms.uText.value = textTex;
    };
    const buildText = () => {
      const wEl = wordRef.current;
      if (!renderer || !tctx || !wEl) return;
      const cr = canvas.getBoundingClientRect();
      const dpr = renderer.getPixelRatio();
      const tw = Math.max(1, Math.round(cr.width * dpr));
      const th = Math.max(1, Math.round(cr.height * dpr));
      const resized = !textTex || tw !== textCanvas.width || th !== textCanvas.height;
      textCanvas.width = tw;
      textCanvas.height = th;
      tctx.clearRect(0, 0, tw, th);
      const cs = getComputedStyle(wEl);
      tctx.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
      tctx.fillStyle = "#fff";
      const wy = parseFloat(cs.getPropertyValue("--wy")) || 1;
      wEl.querySelectorAll<HTMLElement>(".fsh-ch > span").forEach((sp) => {
        const probe = document.createElement("i");
        probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
        sp.appendChild(probe);
        const baseline = probe.getBoundingClientRect().top;
        sp.removeChild(probe);
        const sr = sp.getBoundingClientRect();
        tctx.setTransform(1, 0, 0, wy, (sr.left - cr.left) * dpr, (baseline - cr.top) * dpr);
        tctx.fillText(sp.textContent || "", 0, 0);
        tctx.setTransform(1, 0, 0, 1, 0, 0);
      });
      if (resized) makeTex();
      else if (textTex) textTex.needsUpdate = true;
    };

    let inkOn = 0;
    let t0 = Infinity;
    // If the word texture is drawn before the letters and web font have settled (slow load,
    // background tab), the canvas paints over the real word. Redraw it a few times once inked.
    const redraws: number[] = [];
    let disposed = false;
    const settleText = () => {
      [400, 1500, 3500].forEach((ms) => redraws.push(window.setTimeout(buildText, ms)));
      document.fonts?.ready.then(() => {
        if (!disposed) buildText();
      });
    };
    const cancelReady = whenReady(() => {
      t0 = performance.now();
      inkOn = window.setTimeout(() => {
        buildText();
        maskRevealMat.uniforms.uTextOn.value = 1;
        hero.classList.add("inked");
        settleText();
      }, 1850);
    });

    const resize = () => {
      if (!renderer) return;
      renderer.setSize(hero.clientWidth, hero.clientHeight, false);
      requestAnimationFrame(() => requestAnimationFrame(buildText));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(hero);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(hero);

    const mouse = { x: 0.5, y: 0.5 };
    const prevMouse = { x: 0.5, y: 0.5 };
    let mouseHasMoved = false;
    let userMoved = false;
    const INTRO_START = 900;
    const INTRO_LEN = 2600;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      if (!userMoved) {
        userMoved = true;
        prevMouse.x = x;
        prevMouse.y = y;
      }
      mouse.x = x;
      mouse.y = y;
      mouseHasMoved = true;
    };
    hero.addEventListener("pointermove", onPointerMove, { passive: true });

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;
      splatMat.uniforms.uAspectRatio.value = hero.clientWidth / Math.max(1, hero.clientHeight);

      // until the visitor moves, one guided sweep crosses the page (also what touch screens see)
      if (!userMoved) {
        const t = performance.now() - t0 - INTRO_START;
        if (t >= 0 && t <= INTRO_LEN) {
          const p = t / INTRO_LEN;
          const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const nx = 0.06 + 0.88 * e;
          const ny = 0.5 + 0.16 * Math.sin(e * Math.PI * 2.4);
          if (!mouseHasMoved) {
            prevMouse.x = nx;
            prevMouse.y = ny;
          }
          mouse.x = nx;
          mouse.y = ny;
          mouseHasMoved = true;
        }
      }

      if (mouseHasMoved) {
        const dx = mouse.x - prevMouse.x;
        const dy = mouse.y - prevMouse.y;
        if (Math.hypot(dx, dy) > 0.0001) {
          splatMat.uniforms.uTarget.value = velocityFBO.read.texture;
          splatMat.uniforms.uPoint.value.set(mouse.x, mouse.y);
          splatMat.uniforms.uColor.value.set(dx * settings.splatForce, dy * settings.splatForce, 0);
          splatMat.uniforms.uRadius.value = settings.splatRadius;
          renderPass(splatMat, velocityFBO.write);
          velocityFBO.swap();

          splatMat.uniforms.uTarget.value = dyeFBO.read.texture;
          splatMat.uniforms.uColor.value.set(1, 1, 1);
          splatMat.uniforms.uRadius.value = settings.splatRadius * 1.35;
          renderPass(splatMat, dyeFBO.write);
          dyeFBO.swap();
        }
        prevMouse.x = mouse.x;
        prevMouse.y = mouse.y;
      }

      advectionMat.uniforms.uVelocity.value = velocityFBO.read.texture;
      advectionMat.uniforms.uSource.value = velocityFBO.read.texture;
      advectionMat.uniforms.uTexelSize.value = simTexelSize;
      advectionMat.uniforms.uDissipation.value = settings.velocityDissipation;
      renderPass(advectionMat, velocityFBO.write);
      velocityFBO.swap();

      advectionMat.uniforms.uVelocity.value = velocityFBO.read.texture;
      advectionMat.uniforms.uSource.value = dyeFBO.read.texture;
      advectionMat.uniforms.uTexelSize.value = dyeTexelSize;
      advectionMat.uniforms.uDissipation.value = settings.dyeDissipation;
      renderPass(advectionMat, dyeFBO.write);
      dyeFBO.swap();

      divergenceMat.uniforms.uVelocity.value = velocityFBO.read.texture;
      renderPass(divergenceMat, divergenceRT);

      renderer?.setRenderTarget(pressureFBO.read);
      renderer?.clear();
      renderer?.setRenderTarget(null);
      pressureMat.uniforms.uDivergence.value = divergenceRT.texture;
      for (let i = 0; i < settings.pressureIterations; i++) {
        pressureMat.uniforms.uPressure.value = pressureFBO.read.texture;
        renderPass(pressureMat, pressureFBO.write);
        pressureFBO.swap();
      }

      gradientSubMat.uniforms.uPressure.value = pressureFBO.read.texture;
      gradientSubMat.uniforms.uVelocity.value = velocityFBO.read.texture;
      renderPass(gradientSubMat, velocityFBO.write);
      velocityFBO.swap();

      maskRevealMat.uniforms.uDye.value = dyeFBO.read.texture;
      renderPass(maskRevealMat, null);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      cancelReady();
      window.clearTimeout(inkOn);
      disposed = true;
      redraws.forEach((id) => window.clearTimeout(id));
      hero.classList.remove("inked");
      textTex?.dispose();
      ro.disconnect();
      io.disconnect();
      hero.removeEventListener("pointermove", onPointerMove);
      quadGeo.dispose();
      [splatMat, advectionMat, divergenceMat, pressureMat, gradientSubMat, maskRevealMat].forEach((m) => m.dispose());
      velocityFBO.dispose();
      pressureFBO.dispose();
      dyeFBO.dispose();
      divergenceRT.dispose();
      renderer?.dispose();
    };
  }, []);

  const scrollOn = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("intro");
    if (!target) return;
    e.preventDefault();
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="fsh" ref={heroRef}>
      <canvas ref={canvasRef} className="fsh-mask-canvas" aria-hidden="true" />

      <div className="fsh-mark">
        <p className="fsh-meta fsh-rise fsh-d1">
          <span>Since {site.founded}</span>
          <span>Dahisar (E), Mumbai</span>
          <span className="fsh-clock">
            <b aria-hidden="true" />
            IST – {clock}
          </span>
        </p>
        <h1 className="fsh-word" ref={wordRef} aria-label={`Purity you trust — ${site.name}`}>
          {Array.from(WORD).map((ch, i) => (
            <span key={i} className="fsh-ch" aria-hidden="true">
              <span style={{ "--i": i } as CSSProperties}>{ch}</span>
            </span>
          ))}
        </h1>
      </div>

      <div className="fsh-body">
        <div className="fsh-lead">
          <p className="fsh-statement fsh-rise fsh-d1">
            {STATEMENT} <em>{STATEMENT_HL}</em>
          </p>
          <div className="fsh-actions fsh-rise fsh-d2">
            <TLink href="/contact" className="btn btn-ink btn-sm">
              <span>Request a quote</span>
            </TLink>
            <TLink href="/products" className="link-arrow fsh-cat-link">
              View catalogue <span aria-hidden="true">→</span>
            </TLink>
          </div>
        </div>
        <div className="fsh-index fsh-rise fsh-d2">
          <span className="fsh-index-title" id="fsh-index-title">
            (What we supply)
          </span>
          <ul aria-labelledby="fsh-index-title">
            {SERVICES.map((sv, i) => (
              <li key={sv.href}>
                <TLink href={sv.href} className="fsh-index-link">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{sv.label}</span>
                  <i aria-hidden="true">→</i>
                </TLink>
              </li>
            ))}
          </ul>
        </div>
        <a className="fsh-scroll fsh-rise fsh-d2" href="#intro" onClick={scrollOn} aria-label="Scroll to explore">
          <svg className="fsh-ring" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path id="fsh-ring-path" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
            </defs>
            <text>
              <textPath href="#fsh-ring-path" textLength="286" lengthAdjust="spacing">
                {SCROLL_LABEL.toUpperCase()}
              </textPath>
            </text>
          </svg>
          <i aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 12 12" fill="none">
              <path d="M6 2v8M3 7l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </i>
        </a>
      </div>
    </section>
  );
}
