"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site, telHref, waHref } from "@/lib/site";
import { gsap } from "@/lib/gsap";
import { TLink } from "./Transition";
import HexLogo from "./HexLogo";
import BrandName from "./BrandName";

export default function Header() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onLight, setOnLight] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 200 && y > last);
      setScrolled(y > 40);
      const hero = document.querySelector(".fsh, .page-hero--light");
      const limit = hero instanceof HTMLElement ? hero.offsetHeight * 0.78 : window.innerHeight * 0.72;
      setOnLight(Boolean(hero) && y < limit);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    if (open) {
      gsap
        .timeline()
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.inOut" })
        .fromTo(el.querySelectorAll(".menu-link"), { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 0.8, ease: "expo.out" }, "-=0.35");
    } else {
      gsap.to(el, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.5,
        ease: "expo.inOut",
        onComplete: () => gsap.set(el, { visibility: "hidden" }),
      });
    }
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className={`site-header${hidden && !open ? " is-hidden" : ""}${scrolled && !open ? " is-scrolled" : ""}${onLight && !open ? " on-light" : ""}`}>
        <div className="wrap grid12 header-inner">
          <TLink href="/" className="brand" aria-label={`${site.name} — home`}>
            <HexLogo size={44} priority />
            <span className="brand-name">
              <BrandName />
              <small className="mono">{site.descriptor}</small>
            </span>
          </TLink>
          <nav className="nav-desktop" aria-label="Main">
            {nav.map((n, i) => (
              <TLink key={n.href} href={n.href} className={`nav-link${isActive(n.href) ? " is-active" : ""}`}>
                <sup>0{i + 1}</sup>
                {n.label}
              </TLink>
            ))}
          </nav>
          <TLink href="/contact" className="btn btn-gold btn-sm nav-cta">
            <span>Get a quote</span>
          </TLink>
          <button
            type="button"
            className={`menu-toggle${open ? " is-open" : ""}`}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
            <i />
          </button>
        </div>
      </header>

      <div ref={menu} className="menu-overlay" aria-hidden={!open}>
        <nav aria-label="Mobile">
          {nav.map((n, i) => (
            <div key={n.href} className="menu-line">
              <TLink href={n.href} className="menu-link">
                {n.label}
                <span className="mono">0{i + 1}</span>
              </TLink>
            </div>
          ))}
        </nav>
        <div className="menu-foot mono">
          <a href={telHref(site.phones[0])}>{site.phones[0]}</a>
          <a href={waHref()} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          {site.emails.map((e) => (
            <a key={e} href={`mailto:${e}`}>
              {e}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
