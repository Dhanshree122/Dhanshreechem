import type { ReactNode } from "react";
import { Parallax, Reveal, SplitReveal } from "./Motion";
import { HexCluster, SectionLabel } from "./Bits";

export default function PageHero({
  n,
  eyebrow,
  title,
  lead,
  aside,
  tone = "dark",
}: {
  n: string;
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  aside?: ReactNode;
  tone?: "dark" | "light";
}) {
  return (
    <section className={`page-hero${tone === "light" ? " page-hero--light" : ""}`}>
      <Parallax className="page-hero-art" speed={0.15}>
        <HexCluster />
      </Parallax>
      <div className="wrap grid12">
        <SectionLabel n={n} className="c-1-12">
          {eyebrow}
        </SectionLabel>
        <SplitReveal as="h1" className="t-h1 page-hero-title" immediate>
          {title}
        </SplitReveal>
      </div>
      <Reveal className="wrap">
        <div className="grid12 page-hero-foot">
          <p className="t-lead c-1-5" data-stagger>
            {lead}
          </p>
          {aside && (
            <div className="mono page-hero-aside c-9-4" data-stagger>
              {aside}
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}
