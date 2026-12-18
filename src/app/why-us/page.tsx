import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import BrandName from "@/components/BrandName";
import HScroll from "@/components/HScroll";
import WhyCommitments from "@/components/WhyCommitments";
import BrushCard from "@/components/BrushCard";
import { SectionLabel } from "@/components/Bits";

export const metadata: Metadata = {
  title: "Why Us",
  description: "Quality, responsiveness and ethical trade — what makes partnerships with Dhan Shree Chem durable.",
};

const reasons = [
  {
    title: "Purity You Trust",
    text: "Our brand promise is not a slogan — it is the filter for sourcing, packing and delivery decisions across every enquiry.",
    icon: <path d="M50 8 C50 8 22 44 22 62 a28 28 0 0 0 56 0 C78 44 50 8 50 8 Z" />,
  },
  {
    title: "Stock & Packing Flexibility",
    text: "Bulk supply and HDPE drum packing help match plant intake patterns and container planning.",
    icon: (
      <>
        <rect x="24" y="14" width="52" height="72" rx="8" />
        <path d="M24 34 H76 M24 66 H76" />
      </>
    ),
  },
  {
    title: "Ethical Distribution",
    text: "We actively promote responsible distribution and conduct business with fairness toward customers, suppliers and competitors.",
    icon: <path d="M50 10 L84 24 V50 C84 70 68 84 50 90 C32 84 16 70 16 50 V24 Z M36 50 L46 60 L66 40" />,
  },
  {
    title: "Regional Sourcing Reach",
    text: "We arrange globally available and custom-produced materials from high-quality suppliers across the region.",
    icon: (
      <>
        <circle cx="50" cy="50" r="36" />
        <path d="M14 50 H86 M50 14 C34 30 34 70 50 86 M50 14 C66 30 66 70 50 86" />
      </>
    ),
  },
  {
    title: "Indian Market Experience",
    text: "Over a decade serving chemical industries with prompt delivery and a growing product ambition every year.",
    icon: <path d="M50 6 L88 28 V72 L50 94 L12 72 V28 Z M50 30 V50 L64 60" />,
  },
  {
    title: "Sourcing & Technical Support",
    text: "Direct sourcing from vetted manufacturers, and a team that matches each grade to the buyer’s specifications.",
    icon: (
      <>
        <circle cx="42" cy="42" r="26" />
        <path d="M61 61 L86 86 M30 42 H54 M42 30 V54" />
      </>
    ),
  },
];

export default function WhyUs() {
  return (
    <>
      <PageHero
        tone="light"
        eyebrow={
          <>
            Why <BrandName />
          </>
        }
        title={
          <>
            Quality, responsiveness, <em>ethical trade.</em>
          </>
        }
        lead="Buyers, sellers and manufacturers all look for the same fundamentals: reliable product, clear communication and responsible handling."
      />

      <HScroll
        head={
          <>
            <SectionLabel n="01">Differentiators</SectionLabel>
            <h2 className="t-h2">
              What makes partnerships <em>durable.</em>
            </h2>
            <p className="mono hscroll-hint">Keep scrolling →</p>
          </>
        }
      >
        {reasons.map((r, i) => (
          <BrushCard
            key={r.title}
            className={`hcard rounded-xl ${i % 2 === 0 ? "hcard--paper" : "hcard--gold"}`}
          >
            <span className="mono hcard-index">
              0{i + 1} / 0{reasons.length}
            </span>
            <span className="hcard-big" aria-hidden="true">
              0{i + 1}
            </span>
            <svg className="hcard-icon" viewBox="0 0 100 100" aria-hidden="true">
              {r.icon}
            </svg>
            <h3 className="t-h3">{r.title}</h3>
            <p>{r.text}</p>
          </BrushCard>
        ))}
      </HScroll>

      <WhyCommitments />
    </>
  );
}
