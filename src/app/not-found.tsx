import type { Metadata } from "next";
import { TLink } from "@/components/Transition";
import { SectionLabel } from "@/components/Bits";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="page-hero" style={{ minHeight: "80svh" }}>
      <div className="wrap grid12" style={{ rowGap: 32 }}>
        <SectionLabel n="404" className="c-1-12">
          Page not found
        </SectionLabel>
        <h1 className="t-h1 c-1-12">
          This page has <em>evaporated.</em>
        </h1>
        <p className="t-lead c-1-6">The link may be old or mistyped. Everything we supply is one click away.</p>
        <div className="btn-row c-1-12">
          <TLink href="/" className="btn btn-gold">
            <span>Back to home</span>
          </TLink>
          <TLink href="/products" className="btn btn-ghost">
            <span>View products</span>
          </TLink>
        </div>
      </div>
    </section>
  );
}
