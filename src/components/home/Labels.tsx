"use client";

import { useRef, useState } from "react";
import { categories } from "@/lib/products";
import { gsap, ScrollTrigger, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";
import { TLink } from "../Transition";
import { SplitReveal } from "../Motion";
import { HexCluster, SectionLabel } from "../Bits";
import { Molecule } from "../three";

const products = categories.flatMap((c) =>
  c.products
    .filter((p) => p.code !== "AIC" && p.code !== "SOL")
    .map((p) => ({
      ...p,
      cat: c.title,
    })),
);

/** Core grades: pins cleanly on scroll and expands each grade blade one by one. */
export default function Labels() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useReadyAnim(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1021px)", () => {
      const pin = pinRef.current;
      if (!pin || prefersReducedMotion()) return;

      let lastIdx = 0;
      const total = products.length;

      ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: "+=280%",
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const idx = Math.min(total - 1, Math.floor(self.progress * total));
          if (idx !== lastIdx) {
            lastIdx = idx;
            setActive(idx);
          }
        },
      });
    });

    return () => mm.revert();
  }, sectionRef);

  return (
    <section ref={sectionRef} className="labels">
      <div ref={pinRef} className="labels-pin">
        <div className="wrap labels-pin-wrap">
          <div className="grid12 sec-head labels-sec-head">
            <SectionLabel n="04" className="c-1-3">
              Spec sheet
            </SectionLabel>
            <SplitReveal as="h2" className="t-h2 c-4-6">
              Every grade, <em>clearly labelled.</em>
            </SplitReveal>
            <div className="c-10-3 gspec-head-action">
              <TLink href="/products" className="link-arrow">
                Full catalogue <span aria-hidden="true">→</span>
              </TLink>
            </div>
          </div>

          <div className="gblades">
            {products.map((p, i) => {
              const isActive = i === active;
              return (
                <div
                  key={p.code}
                  className={`gblade rounded-xl${isActive ? " is-active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActive(i);
                    }
                  }}
                >
                  {/* Collapsed vertical spine */}
                  <div className="gblade-spine" aria-hidden={isActive}>
                    <span className="gblade-spine-n mono">0{i + 1}</span>
                    <span className="gblade-spine-code">{p.code}</span>
                    <span className="gblade-spine-dot" />
                  </div>

                  {/* Expanded clean minimal panel */}
                  <div className="gblade-panel" aria-hidden={!isActive}>
                    {/* Top-right architectural HexCluster watermark + live 3D glossy molecule */}
                    <div className="gblade-art-wrap" aria-hidden="true">
                      <HexCluster className="gblade-hex-bg" />
                      {isActive && <Molecule molecule={p.molecule} className="gblade-mol" />}
                    </div>

                    <div className="gblade-top mono">
                      <span className="gblade-cat">
                        0{i + 1} · {p.cat}
                      </span>
                    </div>

                    <div className="gblade-main">
                      <span className="gblade-code">{p.code}</span>
                      <h3 className="gblade-name">{p.name}</h3>
                      <p className="gblade-spec-line mono">
                        <span>{p.formula}</span>
                        {p.cas && (
                          <>
                            <span className="gblade-sep" aria-hidden="true">
                              ·
                            </span>
                            <span>CAS {p.cas}</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="gblade-foot">
                      <TLink
                        href={`/contact?product=${encodeURIComponent(p.name)}`}
                        className="btn btn-ink"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>Request quote</span>
                      </TLink>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
