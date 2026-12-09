"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "./SmoothScroll";
import HexLogo from "./HexLogo";

type Ctx = { go: (href: string) => void };
const TransitionCtx = createContext<Ctx>({ go: () => {} });

// viewBox 0 0 100 100, preserveAspectRatio none
const coverPath = (edge: number, bulge: number) =>
  `M0 100 L0 ${edge} Q50 ${edge - bulge} 100 ${edge} L100 100 Z`;
const revealPath = (edge: number, bulge: number) =>
  `M0 0 L0 ${edge} Q50 ${edge + bulge} 100 ${edge} L100 0 Z`;

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const path2 = useRef<SVGPathElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pending = useRef(false);

  const go = useCallback(
    (href: string) => {
      const target = href.split("#")[0] || "/";
      if (busy.current) return;
      if (target === window.location.pathname) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (prefersReducedMotion() || !wrap.current || !path.current) {
        router.push(href);
        return;
      }
      busy.current = true;
      pending.current = true;
      getLenis()?.stop();
      // gold wave leads, navy sheet follows; logo appears on the navy
      const sweep = (el: SVGPathElement | null, at: number, tl: gsap.core.Timeline) => {
        const st = { edge: 100 };
        tl.to(
          st,
          {
            edge: 0,
            duration: 0.8,
            ease: "power3.inOut",
            onUpdate: () => {
              const p = 1 - st.edge / 100;
              el?.setAttribute("d", coverPath(st.edge, Math.sin(p * Math.PI) * 24));
            },
          },
          at,
        );
      };
      const tl = gsap.timeline({ onComplete: () => router.push(href) }).set(wrap.current, { visibility: "visible" });
      sweep(path.current, 0, tl);
      sweep(path2.current, 0.14, tl);
      tl.fromTo(
        mark.current,
        { autoAlpha: 0, scale: 0.7, y: 30 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.8)" },
        0.62,
      );
    },
    [router],
  );

  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.start();
    } else window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // links like /products#glycols land on their section
      const target = window.location.hash && document.querySelector(window.location.hash);
      if (target instanceof HTMLElement) {
        if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
        else target.scrollIntoView();
      }
    });

    const tl = gsap
      .timeline({
        delay: 0.15,
        onComplete: () => {
          gsap.set(wrap.current, { visibility: "hidden" });
          busy.current = false;
        },
      })
      .to(mark.current, { autoAlpha: 0, scale: 0.85, y: -20, duration: 0.3, ease: "power2.in" });
    // navy lifts first, revealing the gold, which lifts after it
    [path2.current, path.current].forEach((el, i) => {
      const st = { edge: 100 };
      tl.to(
        st,
        {
          edge: 0,
          duration: 0.85,
          ease: "power3.inOut",
          onUpdate: () => {
            const p = 1 - st.edge / 100;
            el?.setAttribute("d", revealPath(st.edge, Math.sin(p * Math.PI) * 24));
          },
        },
        0.1 + i * 0.14,
      );
    });
  }, [pathname]);

  return (
    <TransitionCtx.Provider value={{ go }}>
      {children}
      <div ref={wrap} className="page-transition" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path ref={path} className="pt-gold" d={coverPath(100, 0)} />
          <path ref={path2} className="pt-navy" d={coverPath(100, 0)} />
        </svg>
        <div ref={mark} className="page-transition-mark">
          <HexLogo size={120} />
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}

type TLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
};

/** Internal link that plays the liquid page transition. */
export function TLink({ href, onClick, children, ...rest }: TLinkProps) {
  const { go } = useContext(TransitionCtx);
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(href);
      }}
    >
      {children}
    </Link>
  );
}
