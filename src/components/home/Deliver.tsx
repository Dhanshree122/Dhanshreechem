"use client";

import { useRef } from "react";
import Image from "next/image";
import { categories } from "@/lib/products";
import { gsap, prefersReducedMotion, useReadyAnim } from "@/lib/gsap";
import { TLink } from "../Transition";
import { SplitReveal } from "../Motion";
import { SectionLabel } from "../Bits";

const familyConfig: Record<
  string,
  { image: string; tone: "paper" | "gold"; eyebrow: string; context: string }
> = {
  glycols: {
    image: "/products/glycols.jpg",
    tone: "paper",
    eyebrow: "Bulk & HDPE Drum",
    context: "Polyester intermediates, coolants, solvents & process chemistry.",
  },
  confectionery: {
    image: "/products/confectionery.jpg",
    tone: "gold",
    eyebrow: "HDPE Drums & Bags",
    context: "Confectionery & Industrial grade with documentation support.",
  },
  industrial: {
    image: "/products/industrial.jpg",
    tone: "paper",
    eyebrow: "Regional Sourcing",
    context: "Solvents & Allied Industrial Chemicals arranged with practical packing options.",
  },
};

/** Product portfolio: pinned full-screen stacking deck where each full-bleed image splits 50/50. */
export default function Deliver() {
  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  useReadyAnim(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 901px)", () => {
      const deck = deckRef.current;
      if (!deck) return;

      const cards = gsap.utils.toArray<HTMLElement>(".pdeck-card", deck);
      const steps = gsap.utils.toArray<HTMLElement>(".pdeck-step", deck);
      if (cards.length < 3) return;

      if (prefersReducedMotion()) {
        cards.forEach((card) => {
          const media = card.querySelector(".pdeck-media");
          const img = card.querySelector(".pdeck-img");
          const reveals = card.querySelectorAll(".pdeck-reveal");
          gsap.set(media, { xPercent: -50 });
          gsap.set(img, { xPercent: 25, scale: 1 });
          gsap.set(reveals, { opacity: 1, y: 0 });
        });
        return;
      }

      // Initial stacked positions: card 0 centered, cards 1 & 2 queued below viewport
      gsap.set(cards[0], { yPercent: 0, scale: 1, force3D: true });
      gsap.set([cards[1], cards[2]], { yPercent: 108, scale: 1, force3D: true });

      cards.forEach((card) => {
        gsap.set(card.querySelector(".pdeck-media"), { xPercent: 0, force3D: true });
        gsap.set(card.querySelector(".pdeck-img"), { xPercent: 0, scale: 1.12, force3D: true });
        gsap.set(card.querySelectorAll(".pdeck-reveal"), { opacity: 0, y: 24, force3D: true });
        gsap.set(card.querySelector(".pdeck-veil"), { opacity: 0 });
      });

      const setActiveStep = (index: number) => {
        steps.forEach((el, i) => {
          el.classList.toggle("is-active", i === index);
          el.classList.toggle("is-past", i < index);
        });
      };
      setActiveStep(0);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: deck,
          start: "top top",
          end: "+=285%",
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const activeIdx = p < 0.31 ? 0 : p < 0.67 ? 1 : 2;
            setActiveStep(activeIdx);
          },
        },
      });

      // Helper: split one card from 100% full-bleed photo -> 50/50 photo + copy
      const addSplit = (card: HTMLElement, at: number) => {
        const media = card.querySelector(".pdeck-media");
        const img = card.querySelector(".pdeck-img");
        const reveals = card.querySelectorAll(".pdeck-reveal");

        tl.to(
          media,
          { xPercent: -50, duration: 0.9, ease: "power2.inOut", force3D: true },
          at,
        )
          .to(
            img,
            { xPercent: 25, scale: 1, duration: 0.95, ease: "power2.inOut", force3D: true },
            at,
          )
          .to(
            reveals,
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.055,
              ease: "power3.out",
              force3D: true,
            },
            at + 0.34,
          );
      };

      // ── Chapter 01: Glycols ──
      tl.to(
        cards[0].querySelector(".pdeck-img"),
        { scale: 1.08, duration: 0.16, ease: "none" },
        0,
      );
      addSplit(cards[0], 0.16);

      // ── Chapter 02: Confectionery Inputs rises & stacks over 01 ──
      tl.to(
        cards[0],
        { scale: 0.93, yPercent: -3.5, duration: 0.78, ease: "power2.inOut", force3D: true },
        1.65,
      )
        .to(
          cards[0].querySelector(".pdeck-veil"),
          { opacity: 0.42, duration: 0.78, ease: "power2.inOut" },
          1.65,
        )
        .to(
          cards[1],
          { yPercent: 0, duration: 0.82, ease: "power3.out", force3D: true },
          1.65,
        );
      addSplit(cards[1], 2.52);

      // ── Chapter 03: Industrial Chemicals rises & stacks over 02 ──
      tl.to(
        cards[0],
        { scale: 0.88, yPercent: -6.5, duration: 0.78, ease: "power2.inOut", force3D: true },
        3.95,
      )
        .to(
          cards[0].querySelector(".pdeck-veil"),
          { opacity: 0.68, duration: 0.78, ease: "power2.inOut" },
          3.95,
        )
        .to(
          cards[1],
          { scale: 0.93, yPercent: -3.5, duration: 0.78, ease: "power2.inOut", force3D: true },
          3.95,
        )
        .to(
          cards[1].querySelector(".pdeck-veil"),
          { opacity: 0.42, duration: 0.78, ease: "power2.inOut" },
          3.95,
        )
        .to(
          cards[2],
          { yPercent: 0, duration: 0.82, ease: "power3.out", force3D: true },
          3.95,
        );
      addSplit(cards[2], 4.82);

      // Hold final beat so user can read Chapter 03 before unpinning
      tl.to({}, { duration: 0.45 }, 5.75);
    });

    return () => mm.revert();
  }, sectionRef);

  return (
    <section ref={sectionRef} className="section deliver deliver-deck">
      <div className="wrap">
        <div className="grid12 sec-head pdeck-sec-head">
          <SectionLabel n="02" className="c-1-3">
            Portfolio
          </SectionLabel>
          <SplitReveal as="h2" className="t-h2 c-4-6">
            Chemicals product families, held to <em>one standard.</em>
          </SplitReveal>
          <div className="c-10-3 psplit-head-action">
            <TLink href="/products" className="link-arrow">
              Full catalogue <span aria-hidden="true">→</span>
            </TLink>
          </div>
        </div>
      </div>

      <div ref={deckRef} className="pdeck">
        <div className="wrap pdeck-wrap">
          <div className="pdeck-hud">
            <div className="pdeck-steps mono">
              {categories.map((c, i) => (
                <span key={c.id} className={`pdeck-step${i === 0 ? " is-active" : ""}`}>
                  <span className="pdeck-step-n">{c.index}</span>
                  <span className="pdeck-step-name">{c.title}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="pdeck-stage">
            {categories.map((c, idx) => {
              const cfg = familyConfig[c.id] ?? {
                image: "/products/glycols.jpg",
                tone: "paper" as const,
                eyebrow: "Product family",
                context: "",
              };
              const isGold = cfg.tone === "gold";

              return (
                <article
                  key={c.id}
                  className={`pdeck-card psplit-card--${cfg.tone} p-4 rounded-xl`}
                  style={{ zIndex: idx + 1 }}
                >
                  <div className="pdeck-inner">
                    <div className="pdeck-media rounded-xl">
                      <Image
                        src={cfg.image}
                        alt={c.title}
                        fill
                        sizes="(max-width: 900px) 94vw, 88vw"
                        priority={idx === 0}
                        className="pdeck-img"
                      />
                    </div>

                    <div className="pdeck-copy">
                      <div className="psplit-meta mono pdeck-reveal">
                        <span className="psplit-n">
                          <span className="psplit-hex" aria-hidden="true" />
                          {c.index} / 0{categories.length}
                        </span>
                        <span>{cfg.eyebrow}</span>
                      </div>

                      <div className="psplit-body">
                        <h3 className="psplit-title pdeck-reveal">{c.title}</h3>
                        <p className="psplit-desc pdeck-reveal">{c.short}</p>
                        <ul className="psplit-products">
                          {c.products.map((p) => (
                            <li key={p.code} className="psplit-product pdeck-reveal">
                              <span>{p.name}</span>
                              {p.code !== "SOL" && p.code !== "AIC" && (
                                <span className="mono psplit-code">{p.code}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                        {cfg.context && (
                          <p className="psplit-context pdeck-reveal">{cfg.context}</p>
                        )}
                      </div>

                      <div className="psplit-actions pdeck-reveal">
                        <TLink
                          href={`/products#${c.id}`}
                          className={`btn ${isGold ? "btn-ink" : "btn-red"}`}
                        >
                          <span>Explore {c.title}</span>
                        </TLink>
                        <TLink
                          href={`/contact?product=${encodeURIComponent(c.title)}`}
                          className="link-arrow psplit-quote"
                        >
                          Request quote <span aria-hidden="true">→</span>
                        </TLink>
                      </div>
                    </div>
                  </div>
                  <div className="pdeck-veil" aria-hidden="true" />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
