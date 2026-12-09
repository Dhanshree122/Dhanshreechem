import { mapDirectionsHref, nav, site, telHref, waHref } from "@/lib/site";
import { categories } from "@/lib/products";
import { TLink } from "./Transition";
import { Magnetic, SplitReveal } from "./Motion";
import { HexCluster, SectionLabel } from "./Bits";
import HexLogo from "./HexLogo";

export default function Footer() {
  return (
    <footer className="footer">
      {/* Layered liquid gradient waves */}
      <svg
        className="footer-waves"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fw-back" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5e0303" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#d90404" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#7a1b04" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id="fw-mid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d90404" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#df6a08" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#d90404" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="fw-front" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e88912" stopOpacity="0.96" />
            <stop offset="48%" stopColor="#f5c62c" stopOpacity="1" />
            <stop offset="100%" stopColor="#f5c62c" stopOpacity="1" />
          </linearGradient>
          <filter id="fw-blur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        {/* Back atmospheric crimson wave */}
        <path
          className="fw-layer fw-layer--1"
          fill="url(#fw-back)"
          filter="url(#fw-blur)"
          d="M-80 490 C 220 380, 520 570, 860 450 C 1140 350, 1340 455, 1520 405 L 1520 960 L -80 960 Z"
        />
        {/* Middle sweeping crimson-to-amber wave */}
        <path
          className="fw-layer fw-layer--2"
          fill="url(#fw-mid)"
          filter="url(#fw-blur)"
          d="M-80 615 C 260 535, 520 700, 880 590 C 1180 495, 1340 605, 1520 545 L 1520 960 L -80 960 Z"
        />
        {/* Front radiant gold wave */}
        <path
          className="fw-layer fw-layer--3"
          fill="url(#fw-front)"
          filter="url(#fw-blur)"
          d="M-80 715 C 300 650, 580 780, 940 685 C 1200 615, 1360 700, 1520 660 L 1520 960 L -80 960 Z"
        />
      </svg>

      {/* Subtle architectural watermark */}
      <div className="footer-art" aria-hidden="true">
        <HexCluster />
      </div>

      <div className="wrap footer-shell">
        <div className="grid12 footer-cta">
          <SectionLabel n="→" className="c-1-12 footer-label">
            Commercial enquiry
          </SectionLabel>

          <SplitReveal as="h2" className="t-h1 footer-title">
            Let&apos;s move your next <em>order.</em>
          </SplitReveal>

          <div className="footer-cta-side">
            <Magnetic>
              <TLink href="/contact" className="orb" aria-label="Get a quote">
                <svg className="orb-ring" viewBox="0 0 200 200" aria-hidden="true">
                  <defs>
                    <path
                      id="orb-ring-path"
                      d="M 100,100 m -76,0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
                    />
                  </defs>
                  <circle cx="100" cy="100" r="95" className="orb-track" />
                  <text className="orb-ring-text">
                    <textPath href="#orb-ring-path" textLength="472" lengthAdjust="spacing">
                      GET A QUOTE ✦ DIRECT DESK ✦ MUMBAI ✦{" "}
                    </textPath>
                  </text>
                </svg>
                <span className="orb-core">
                  <span className="orb-arrow" aria-hidden="true">
                    ↗
                  </span>
                  <span className="orb-label">Get a quote</span>
                </span>
              </TLink>
            </Magnetic>
          </div>

          <div className="footer-lead-wrap">
            <p className="t-lead footer-lead">
              Tell us the grade, packing and quantity. We respond with availability guidance and packing
              recommendations suited to your logistics plan.
            </p>
            <div className="footer-quick-links">
              <a href={waHref()} target="_blank" rel="noopener noreferrer" className="link-arrow footer-quick">
                WhatsApp desk <span aria-hidden="true">→</span>
              </a>
              <a href={`mailto:${site.email}`} className="link-arrow footer-quick">
                {site.email} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>

        <div className="grid12 footer-grid">
          <div className="footer-brand">
            <HexLogo size={64} />
            <p className="footer-tagline">
              {site.descriptor} since {site.founded}. Purity you trust.
            </p>
            <span className="mono footer-origin">{site.city} · Est. {site.founded}</span>
          </div>

          <div className="footer-col">
            <p className="mono footer-h">Navigate</p>
            {nav.map((n) => (
              <TLink key={n.href} href={n.href} className="footer-link">
                {n.label}
              </TLink>
            ))}
          </div>

          <div className="footer-col">
            <p className="mono footer-h">Products</p>
            {categories.map((c) => (
              <TLink key={c.id} href={`/products#${c.id}`} className="footer-link">
                {c.title}
              </TLink>
            ))}
          </div>

          <div className="footer-col">
            <p className="mono footer-h">Direct desk</p>
            {site.phones.map((p) => (
              <a key={p} href={telHref(p)} className="footer-link">
                {p}
              </a>
            ))}
            <a href={waHref()} target="_blank" rel="noopener noreferrer" className="footer-link">
              WhatsApp
            </a>
            <a href={mapDirectionsHref} target="_blank" rel="noopener noreferrer" className="footer-address">
              {site.addressLines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </a>
          </div>
        </div>
      </div>

      <div className="wrap footer-word" aria-hidden="true">
        <svg viewBox="0 0 1200 175" className="footer-word-svg">
          <defs>
            <linearGradient id="fw-word-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffcf4" stopOpacity="0.86" />
              <stop offset="58%" stopColor="#fff9e8" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#fff6dc" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          <text
            x="600"
            y="156"
            textAnchor="middle"
            textLength="1196"
            lengthAdjust="spacingAndGlyphs"
            fill="url(#fw-word-grad)"
            className="footer-word-text"
          >
            DHAN SHREE CHEM
          </text>
        </svg>
      </div>

      <div className="wrap footer-base mono">
        <span>
          © {new Date().getFullYear()} {site.name}
        </span>
        <span>{site.city}</span>
        <span>Purity you trust · Est. {site.founded}</span>
      </div>
    </footer>
  );
}
