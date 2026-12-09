import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ChemicalReveal from "@/components/home/ChemicalReveal";
import ProductsCatalogue from "@/components/ProductsCatalogue";
import { Reveal } from "@/components/Motion";
import { categories } from "@/lib/products";
import { TLink } from "@/components/Transition";
import { SectionLabel } from "@/components/Bits";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Glycols (MEG, DEG, TEG), liquid glucose, maize starch powder and industrial solvents — bulk or HDPE drum.",
};

export default function Products() {
  return (
    <>
      <PageHero
        tone="light"
        n="00"
        eyebrow="Product portfolio"
        title={
          <>
            Grade. Packing. <em>Reliability.</em>
          </>
        }
        lead="A clear catalogue for buyers who need the right grade in the right packing — confirmed at enquiry, delivered on schedule."
        aside={
          <nav className="jump jump--light" aria-label="Categories">
            {categories.map((c) => (
              <a key={c.id} href={`#${c.id}`}>
                <span>{c.title}</span>
                <span className="jump-n">{c.index}</span>
              </a>
            ))}
          </nav>
        }
      />

      <section className="section section-paper pintro">
        <div className="wrap grid12">
          <SectionLabel n="01" className="c-1-3">
            Portfolio standard
          </SectionLabel>
          <ChemicalReveal
            tone="paper"
            className="t-statement c-4-9"
            text="A clear catalogue for buyers who need grade, packing and reliability — not noise. Every family is stocked in Mumbai for predictable bulk tanker or HDPE drum dispatch."
          />
        </div>
      </section>

      <ProductsCatalogue categories={categories} />

      <section className="section section-paper enquiry">
        <div className="wrap grid12">
          <SectionLabel n="04" className="c-1-3">
            Not listed?
          </SectionLabel>
          <h2 className="t-h2 c-4-6">
            Need a grade that is <em>not listed?</em>
          </h2>
          <Reveal className="c-10-3">
            <p className="t-body" data-stagger style={{ marginBottom: 24 }}>
              Share the specification — we arrange it through regional sourcing relationships.
            </p>
            <TLink href="/contact" className="btn btn-red" data-stagger>
              <span>Request a quote</span>
            </TLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
