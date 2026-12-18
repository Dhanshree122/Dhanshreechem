import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ChemicalReveal from "@/components/home/ChemicalReveal";
import WaveMarquee from "@/components/home/WaveMarquee";
import OverviewCards from "@/components/OverviewCards";
import BrushCard from "@/components/BrushCard";
import { Parallax, Reveal, SplitReveal } from "@/components/Motion";
import { TLink } from "@/components/Transition";
import { SectionLabel } from "@/components/Bits";
import HexLogo from "@/components/HexLogo";
import BrandName from "@/components/BrandName";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Serving chemical industries from Mumbai since 2013 — trust, goodwill and ethical distribution.",
};

const pillars = [
  ["Bulk + drum", "Flexible packing"],
  ["B2B focus", "Industry supply"],
  ["Since 2013", "Market experience"],
];

/** Card colours and hover brush per milestone (yellow, red, black) */
const milestoneTones = {
  yellow: { fill: "#ffd84d", lead: "#d90404", trail: "#0b0b0b" },
  red: { fill: "#b80303", lead: "#f5c62c", trail: "#0b0b0b" },
  ink: { fill: "#1c1c1c", lead: "#d90404", trail: "#f5c62c" },
} as const;

const milestones = [
  {
    n: "01",
    tone: "yellow" as const,
    badge: "2013",
    title: "Company established",
    body: (
      <>
        <BrandName /> began serving chemical industries from Mumbai with a focus on reliable supply.
      </>
    ),
    icon: (
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <polygon points="50,10 84,30 84,70 50,90 16,70 16,30" stroke="currentColor" strokeWidth="1.4" />
        <polygon points="50,24 72,37 72,63 50,76 28,63 28,37" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="6" style={{ fill: "var(--ms-accent)" }} />
      </svg>
    ),
  },
  {
    n: "02",
    tone: "red" as const,
    badge: "GROWTH",
    title: "Mumbai market strength",
    body: "Built a strong local footprint through prompt delivery, cost-effective sourcing and customer trust.",
    icon: (
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <line x1="16" y1="80" x2="84" y2="80" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        <rect x="22" y="56" width="12" height="24" stroke="currentColor" strokeWidth="1.4" />
        <rect x="44" y="40" width="12" height="40" stroke="currentColor" strokeWidth="1.4" />
        <rect x="66" y="22" width="12" height="58" style={{ stroke: "var(--ms-accent)" }} strokeWidth="1.6" />
        <polyline points="22,46 48,30 72,14" style={{ stroke: "var(--ms-accent)" }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    n: "03",
    tone: "ink" as const,
    badge: "TODAY",
    title: "Long-term supply partnerships",
    body: "Bulk and HDPE drum packing with clear commercial dialogue for manufacturers across India.",
    icon: (
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="50" cy="50" rx="18" ry="36" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="14" y1="50" x2="86" y2="50" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="20" y1="32" x2="80" y2="32" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.1" />
        <line x1="20" y1="68" x2="80" y2="68" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.1" />
        <circle cx="68" cy="32" r="4.5" style={{ fill: "var(--ms-accent)" }} />
      </svg>
    ),
  },
];

const values = [
  {
    title: "A reputation of trust and goodwill among clients",
    caption: "Built order by order through honest availability guidance and reliable delivery dates.",
    tag: "Mumbai · Since 2013",
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <path d="M60 12 L102 28 V60 C102 85 83 102 60 110 C37 102 18 85 18 60 V28 Z" stroke="currentColor" strokeWidth="1.4" />
        <path d="M60 26 L90 38 V60 C90 78 76 91 60 97 C44 91 30 78 30 60 V38 Z" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        <path d="M44 60 L55 71 L78 48" stroke="#8e8e8e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Responsible distribution across the supply chain",
    caption: "Intact HDPE drums, bulk tankers and handling standards suited to industrial plants.",
    tag: "Safe & Ethical",
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <polygon points="60,16 86,31 86,61 60,76 34,61 34,31" stroke="currentColor" strokeWidth="1.4" />
        <polygon points="34,61 60,76 60,106 34,121 8,106 8,76" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
        <polygon points="86,61 112,76 112,106 86,121 60,106 60,76" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
        <circle cx="60" cy="46" r="6" stroke="#8e8e8e" strokeWidth="2.2" />
        <circle cx="34" cy="91" r="5" fill="#8e8e8e" />
        <circle cx="86" cy="91" r="5" fill="#8e8e8e" />
      </svg>
    ),
  },
  {
    title: "Fair dealings with customers, suppliers and partners",
    caption: "Transparent terms, steady sourcing relationships and clear communication on every RFQ.",
    tag: "Long-Term Trade",
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <line x1="60" y1="20" x2="60" y2="100" stroke="currentColor" strokeWidth="1.4" />
        <line x1="22" y1="38" x2="98" y2="38" stroke="currentColor" strokeWidth="1.4" />
        <line x1="38" y1="100" x2="82" y2="100" stroke="currentColor" strokeWidth="1.6" />
        <path d="M22 38 L10 66 H34 Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M98 38 L86 66 H110 Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="60" cy="38" r="5.5" fill="#8e8e8e" />
      </svg>
    ),
  },
];

const overviewItems = [
  {
    n: "01",
    tag: "Mumbai Warehousing",
    image: "/products/industrial.jpg",
    title: "Company-owned stock",
    body: "Stock held directly in our own Mumbai facilities so availability is confirmed before you commit.",
  },
  {
    n: "02",
    tag: "Reliable Dispatch",
    image: "/products/glycols.jpg",
    title: "Prompt delivery",
    body: "Predictable dispatch schedules built around manufacturing plant timelines and container planning.",
  },
  {
    n: "03",
    tag: "Bulk & HDPE Drum",
    image: "/products/confectionery.jpg",
    title: "Packing to your intake",
    body: "Bulk tanker loads or intact HDPE drums matched to how your facility receives and stores inputs.",
  },
];

export default function About() {
  return (
    <>
      <PageHero
        tone="light"
        eyebrow="About"
        title={
          <>
            Serving chemical industries <em>since 2013.</em>
          </>
        }
        lead="Complete chemical supply with a reputation built on trust, goodwill and cost-effective, ethical distribution."
      />

      <section className="section section-paper story">
        <div className="wrap grid12">
          <SectionLabel n="01" className="c-1-3">
            Our story
          </SectionLabel>
          <SplitReveal as="h2" className="t-h2 c-4-9">
            A Mumbai chemical partner, <em>built on trust.</em>
          </SplitReveal>
          <Parallax className="story-year c-1-3" speed={0.2}>
            <span aria-hidden="true">’13</span>
          </Parallax>
          <div className="story-body c-4-9">
            <Reveal className="story-cols">
              <p data-stagger>
                Established in 2013, we now hold a strong market presence in Mumbai. We offer a variety of
                products in bulk and intact drum packing, with a clear plan to expand product lines as customer
                demand grows.
              </p>
              <p data-stagger>
                Year on year our performance has grown across the portfolio. We support manufacturers with
                glycols, confectionery inputs and industrial chemicals — delivered with ethical standards and
                clear communication.
              </p>
            </Reveal>
            <Reveal className="pillars">
              {pillars.map(([a, b]) => (
                <div key={a} className="pillar" data-stagger>
                  <strong>{a}</strong>
                  <span className="mono">{b}</span>
                </div>
              ))}
            </Reveal>
          </div>
          <Reveal className="story-milestones c-1-12">
            {milestones.map((m) => (
              <BrushCard
                key={m.badge}
                className={`milestone-card milestone-card--${m.tone} rounded-xl`}
                fillColor={milestoneTones[m.tone].fill}
                leadColor={milestoneTones[m.tone].lead}
                trailColor={milestoneTones[m.tone].trail}
                stagger
              >
                <div className="milestone-top">
                  <span className="milestone-badge mono">{m.badge}</span>
                  <span className="milestone-n mono">{m.n}</span>
                </div>
                <div className="milestone-art" aria-hidden="true">
                  {m.icon}
                </div>
                <div className="milestone-copy">
                  <h3 className="milestone-title">{m.title}</h3>
                  <p className="milestone-body">{m.body}</p>
                </div>
              </BrushCard>
            ))}
          </Reveal>
        </div>
      </section>

      <WaveMarquee
        tone="paper"
        items={[
          "ESTABLISHED 2013",
          "PURITY YOU TRUST",
          "MUMBAI INDIA",
          "ETHICAL DISTRIBUTION",
          "COMPANY-OWNED STOCK",
          "BULK & HDPE DRUM",
        ]}
      />

      <section className="section how">
        <div className="wrap grid12">
          <SectionLabel n="02" className="c-1-3">
            How we work
          </SectionLabel>
          <ChemicalReveal
            tone="dark"
            className="t-statement c-4-9"
            text="Cost-effective supply, operated to high standards — committed to exceeding customer expectations through safe, responsive and ethical distribution of chemicals to industry."
          />
        </div>
        <div className="wrap">
          <Reveal className="values rounded-xl">
            {values.map((v, i) => (
              <BrushCard key={v.title} className="value-card" stagger>
                <div className="value-card-head">
                  <span className="value-card-top mono">
                    <span className="value-hex" aria-hidden="true" />
                    Principle 0{i + 1}
                  </span>
                  <span className="value-card-tag mono">{v.tag}</span>
                </div>

                <div className="value-card-art" aria-hidden="true">
                  {v.icon}
                </div>

                <div className="value-card-body">
                  <h3 className="value-card-text">{v.title}</h3>
                  <p className="value-card-cap">{v.caption}</p>
                </div>

                <span className="value-card-n" aria-hidden="true">
                  0{i + 1}
                </span>
              </BrushCard>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section overview">
        <div className="wrap">
          <div className="grid12 sec-head">
            <SectionLabel n="03" className="c-1-3">
              Overview
            </SectionLabel>
            <SplitReveal as="h2" className="t-h2 c-4-9">
              Supply that matches
              <br />
              <em>Industrial Reality.</em>
            </SplitReveal>
          </div>
          <Reveal>
            <OverviewCards items={overviewItems} />
          </Reveal>
        </div>
      </section>

      <section className="section section-paper quote-block">
        <div className="wrap grid12" style={{ rowGap: 48 }}>
          <SectionLabel n="04" className="c-1-3">
            Leadership note
          </SectionLabel>
          <SplitReveal as="blockquote" className="big-quote c-4-9">
            “We look forward to supporting your chemical needs for <em>many years to come.</em>”
          </SplitReveal>
          <Reveal className="quote-meta c-4-5">
            <p data-stagger>
              Our sourcing and supply capabilities offer materials from high-quality suppliers throughout the
              region — arranged to satisfy the specific product needs of the market.
            </p>
            <div className="quote-sign" data-stagger>
              <HexLogo size={40} />
              <span>
                <BrandName />
                <br />
                <strong>{site.contactPerson}</strong>
              </span>
            </div>
          </Reveal>
          <Reveal className="c-10-3" y={20}>
            <TLink href="/contact" className="btn btn-red" data-stagger>
              <span>Speak with our team</span>
            </TLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
