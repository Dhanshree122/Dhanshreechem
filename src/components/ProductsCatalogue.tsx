"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { Category } from "@/lib/products";
import { gsap, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";
import { waHref } from "@/lib/site";
import { SplitReveal } from "./Motion";
import { TLink } from "./Transition";
import { HexCluster } from "./Bits";
import { Molecule } from "./three";

const familyConfig: Record<
  string,
  { photo: string; tone: "paper" | "gold"; packing: string }
> = {
  glycols: {
    photo: "/products/glycols.jpg",
    tone: "paper",
    packing: "Bulk tanker · HDPE drums",
  },
  confectionery: {
    photo: "/products/confectionery.jpg",
    tone: "gold",
    packing: "Bulk · Drums & bags",
  },
  industrial: {
    photo: "/products/industrial.jpg",
    tone: "paper",
    packing: "Bulk · Custom drum packing",
  },
};

function FamilyChapter({ cat, total }: { cat: Category; total: number }) {
  const secRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const cfg = familyConfig[cat.id] ?? {
    photo: "/products/glycols.jpg",
    tone: "paper" as const,
    packing: "Bulk · HDPE drums",
  };
  const isGold = cfg.tone === "gold";

  useReadyAnim(() => {
    const sec = secRef.current;
    if (!sec || prefersReducedMotion()) return;

    const hero = sec.querySelector<HTMLElement>(".pchap-hero");
    const img = sec.querySelector<HTMLElement>(".pchap-img");
    const copyItems = sec.querySelectorAll<HTMLElement>(".pchap-stagger");
    const blades = sec.querySelectorAll<HTMLElement>(".pchap-blade");

    if (hero) {
      gsap.from(hero, {
        y: 64,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        force3D: true,
        scrollTrigger: { trigger: hero, start: "top 86%", once: true },
      });
    }

    if (img && hero) {
      // Soft initial zoom settle + continuous scrubbed vertical parallax
      gsap.fromTo(
        img,
        { scale: 1.18 },
        {
          scale: 1.1,
          duration: 1.45,
          ease: "expo.out",
          force3D: true,
          scrollTrigger: { trigger: hero, start: "top 86%", once: true },
        },
      );
      gsap.fromTo(
        img,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: hero,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7,
          },
        },
      );
    }

    if (copyItems.length && hero) {
      gsap.from(copyItems, {
        y: 26,
        opacity: 0,
        duration: 1,
        stagger: 0.08,
        ease: "power3.out",
        force3D: true,
        scrollTrigger: { trigger: hero, start: "top 80%", once: true },
      });
    }

    if (blades.length) {
      gsap.from(blades, {
        y: 68,
        opacity: 0,
        duration: 1.15,
        stagger: 0.1,
        ease: "expo.out",
        force3D: true,
        scrollTrigger: {
          trigger: sec.querySelector(".pchap-blades"),
          start: "top 88%",
          once: true,
        },
      });
    }
  }, secRef);

  return (
    <section ref={secRef} id={cat.id} className="section pchap">
      <div className="wrap">
        {/* 1. Borderless 50/50 Family Feature Card (Paper / Gold / Paper — photo shown once) */}
        <div className={`pchap-hero pchap-hero--${cfg.tone} p-4 rounded-xl`}>
          <div className="pchap-media rounded-xl">
            <Image
              src={cfg.photo}
              alt={cat.title}
              fill
              sizes="(max-width: 1020px) 94vw, 46vw"
              className="pchap-img"
            />
          </div>

          <div className="pchap-copy">
            <div className="psplit-meta mono pchap-stagger">
              <span className="psplit-n">
                <span className="psplit-hex" aria-hidden="true" />
                {cat.index} / 0{total}
              </span>
              <span>{cfg.packing}</span>
            </div>

            <div className="pchap-body">
              <SplitReveal as="h2" className="pchap-title">
                {cat.title}
              </SplitReveal>
              <p className="pchap-desc pchap-stagger">{cat.long}</p>
              {cat.sourcing && <p className="pchap-sourcing pchap-stagger">{cat.sourcing}</p>}
              {cat.note && <p className="pchap-note pchap-stagger">{cat.note}</p>}
            </div>

            <div className="pchap-actions pchap-stagger">
              <TLink
                href={`/contact?product=${encodeURIComponent(cat.title)}`}
                className={`btn ${isGold ? "btn-ink" : "btn-red"}`}
              >
                <span>Enquire {cat.title}</span>
              </TLink>
              <a
                href={waHref(`Hello Dhan Shree Chem, I would like to enquire about ${cat.title}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow psplit-quote"
              >
                WhatsApp <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* 2. Expanding Horizontal Grade Blades with HexCluster + Live 3D Molecule */}
        <div className="pchap-blades">
          {cat.products.map((p, i) => {
            const isActive = i === active;
            return (
              <div
                key={p.code}
                className={`gblade pchap-blade rounded-xl${isActive ? " is-active" : ""}`}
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

                {/* Expanded clean minimal blade */}
                <div className="gblade-panel" aria-hidden={!isActive}>
                  <div className="gblade-art-wrap" aria-hidden="true">
                    <HexCluster className="gblade-hex-bg" />
                    {isActive && <Molecule molecule={p.molecule} className="gblade-mol" />}
                  </div>

                  <div className="gblade-top mono">
                    <span className="gblade-cat">
                      0{i + 1} · {cat.title}
                    </span>
                  </div>

                  <div className="gblade-main">
                    <span className="gblade-code">{p.code}</span>
                    <h3 className="gblade-name">{p.name}</h3>
                    <p className="pchap-uses">{p.uses}</p>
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
    </section>
  );
}

export default function ProductsCatalogue({ categories }: { categories: Category[] }) {
  return (
    <div className="pchap-list">
      {categories.map((cat) => (
        <FamilyChapter key={cat.id} cat={cat} total={categories.length} />
      ))}
    </div>
  );
}
