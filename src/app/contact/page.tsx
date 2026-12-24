import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import QuoteForm from "@/components/QuoteForm";
import BrushCard from "@/components/BrushCard";
import { Reveal, SplitReveal } from "@/components/Motion";
import { SectionLabel } from "@/components/Bits";
import BrandName from "@/components/BrandName";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/ContactIcons";
import { mapDirectionsHref, mapEmbedSrc, site, telHref, waHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & Quote",
  description:
    "Call, WhatsApp or email Ankit Rabadia and the Dhan Shree Chem team in Dahisar (East), Mumbai for glycols, liquid glucose, maize starch and solvent quotations.",
};

export default function Contact() {
  return (
    <>
      {/* Full-bleed warehouse banner hero */}
      <section className="ch-hero">
        <div className="ch-hero-bg" aria-hidden="true">
          <Image src="/products/industrial.jpg" alt="" fill sizes="100vw" priority />
          <div className="ch-hero-shade" />
        </div>
        <div className="wrap ch-hero-inner">
          <SectionLabel n="00" className="ch-hero-eyebrow">
            Contact
          </SectionLabel>
          <SplitReveal as="h1" className="t-h1 ch-hero-title" immediate>
            Let&apos;s discuss supply, packing and <em>destination.</em>
          </SplitReveal>
          <p className="t-lead ch-hero-lead">
            Reach {site.contactPerson} and M/S <BrandName /> team for availability, grade and packing guidance on
            your next order.
          </p>
        </div>
      </section>

      {/* 2-Column Direct Lines Card + Single-Page Supply Enquiry Form */}
      <section className="section ch-body">
        <div className="wrap ch-grid">
          <BrushCard
            className="ch-card rounded-xl"
            fillColor="#141414"
            leadColor="#3a3a3a"
            trailColor="#5a5a5a"
          >
            <span className="mono ch-card-eyebrow">Direct lines</span>
            <h2 className="ch-card-title">
              <BrandName />
            </h2>
            <p className="ch-card-addr">
              {site.addressLines.map((l, i) => (
                <span key={l}>
                  {l}
                  {i < site.addressLines.length - 1 ? "," : "."}
                </span>
              ))}
            </p>

            <div className="ch-lines">
              <div className="ch-line">
                <span className="mono">President &amp; Co-founder</span>
                <strong>{site.contactPerson}</strong>
              </div>

              <div className="ch-line">
                <span className="mono">Phone / WhatsApp</span>
                <div className="ch-phones">
                  <a
                    href={waHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ch-icon-link"
                    aria-label={`WhatsApp ${site.phones[0]}`}
                  >
                    <WhatsAppIcon className="ch-icon" />
                    {site.phones[0]}
                  </a>
                  {site.phones.slice(1).map((p) => (
                    <a key={p} href={telHref(p)} className="ch-icon-link" aria-label={`Call ${p}`}>
                      <PhoneIcon className="ch-icon" />
                      {p}
                    </a>
                  ))}
                </div>
              </div>

              <div className="ch-line">
                <span className="mono">Email</span>
                <div className="ch-phones">
                  {site.emails.map((e) => (
                    <a key={e} href={`mailto:${e}`} className="ch-icon-link">
                      <MailIcon className="ch-icon" />
                      {e}
                    </a>
                  ))}
                </div>
              </div>

              <div className="ch-line">
                <span className="mono">Response</span>
                <p>
                  We respond directly with grade availability, bulk or HDPE drum packing options and dispatch
                  timelines.
                </p>
              </div>
            </div>

            <div className="ch-card-foot">
              <a
                href={waHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold btn-sm"
              >
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </BrushCard>

          <Suspense>
            <QuoteForm />
          </Suspense>
        </div>
      </section>

      {/* Interactive Office Map */}
      <section className="visit">
        <div className="map-frame">
          <iframe
            title="Dhan Shree Chem on Google Maps"
            src={mapEmbedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="map-tint" aria-hidden="true" />
        </div>
        <div className="wrap grid12">
          <Reveal className="visit-card rounded-xl c-1-4">
            <SectionLabel n="01">Visit our office</SectionLabel>
            <address data-stagger>
              {site.addressLines.map((l, i) => (
                <span key={l}>
                  {l}
                  {i < site.addressLines.length - 1 ? "," : "."}
                </span>
              ))}
            </address>
            <a href={mapDirectionsHref} target="_blank" rel="noopener noreferrer" className="btn btn-ink" data-stagger>
              <span>Get directions</span>
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
