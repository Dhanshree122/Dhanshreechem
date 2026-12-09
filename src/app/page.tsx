import FluidHero from "@/components/home/FluidHero";
import ChemicalReveal from "@/components/home/ChemicalReveal";
import WaveMarquee from "@/components/home/WaveMarquee";
import Deliver from "@/components/home/Deliver";
import TrackRecord from "@/components/home/TrackRecord";
import Labels from "@/components/home/Labels";
import { Reveal } from "@/components/Motion";
import { TLink } from "@/components/Transition";
import { SectionLabel } from "@/components/Bits";

export default function Home() {
  return (
    <>
      <FluidHero />

      <section id="intro" className="section section-paper intro">
        <div className="wrap grid12">
          <SectionLabel n="01" className="c-1-3">
            What we deliver
          </SectionLabel>
          <ChemicalReveal className="t-statement c-4-9" />
          <Reveal className="intro-cols c-4-9">
            <p data-stagger>
              Supplied in bulk or intact HDPE drums, from stock held in company-owned facilities — so plant
              intake and container planning stay on schedule.
            </p>
            <p data-stagger>
              Every enquiry is answered with availability, grade and packing guidance — before you commit.{" "}
              <TLink href="/about" className="link-arrow">
                Our story <span aria-hidden="true">→</span>
              </TLink>
            </p>
          </Reveal>
        </div>
      </section>

      <WaveMarquee />

      <Deliver />

      <TrackRecord />

      <Labels />
    </>
  );
}
