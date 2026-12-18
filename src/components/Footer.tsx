import { mapDirectionsHref, nav, site, telHref, waHref } from "@/lib/site";
import { categories } from "@/lib/products";
import { TLink } from "./Transition";
import { Magnetic, SplitReveal } from "./Motion";
import { HexCluster, SectionLabel } from "./Bits";
import HexLogo from "./HexLogo";
import BrandName, { BrandNameTspans } from "./BrandName";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "./ContactIcons";

export default function Footer() {
  return (
    <footer className="footer">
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
              {site.emails.map((e) => (
                <a key={e} href={`mailto:${e}`} className="link-arrow footer-quick">
                  {e} <span aria-hidden="true">→</span>
                </a>
              ))}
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
            <a
              href={waHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link footer-icon-link"
              aria-label={`WhatsApp ${site.phones[0]}`}
            >
              <WhatsAppIcon className="footer-icon" />
              {site.phones[0]}
            </a>
            {site.phones.slice(1).map((p) => (
              <a key={p} href={telHref(p)} className="footer-link footer-icon-link" aria-label={`Call ${p}`}>
                <PhoneIcon />
                {p}
              </a>
            ))}
            {site.emails.map((e) => (
              <a key={e} href={`mailto:${e}`} className="footer-link footer-icon-link footer-email">
                <MailIcon />
                {e}
              </a>
            ))}
            <a href={mapDirectionsHref} target="_blank" rel="noopener noreferrer" className="footer-address">
              <span className="mono footer-address-label">Add -</span>
              {site.addressLines.map((l, i) => (
                <span key={l}>
                  {l}
                  {i < site.addressLines.length - 1 ? "," : "."}
                </span>
              ))}
            </a>
          </div>
        </div>
      </div>

      <div className="wrap footer-word" aria-hidden="true">
        <svg viewBox="0 0 1200 175" className="footer-word-svg">
          <text
            x="600"
            y="156"
            textAnchor="middle"
            textLength="1196"
            lengthAdjust="spacingAndGlyphs"
            className="footer-word-text"
          >
            <BrandNameTspans />
          </text>
        </svg>
      </div>

      <div className="wrap footer-base mono">
        <span>
          © {new Date().getFullYear()} <BrandName />
        </span>
        <span>{site.city}</span>
        <span>Purity you trust · Est. {site.founded}</span>
      </div>
    </footer>
  );
}
