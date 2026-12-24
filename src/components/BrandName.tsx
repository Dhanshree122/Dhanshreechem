import { OLD_ENGLISH } from "./brandGlyphs";

/** Lettering for the company name. Swap to CORSIVA (also in brandGlyphs.ts) to change it site-wide. */
const G = OLD_ENGLISH;
const VIEW_BOX = `${G.x} ${G.y} ${G.w} ${G.h}`;

/**
 * The company name as the brand writes it: yellow capitals (D, S, C) and red lowercase.
 * Sized in em, so it follows the font-size of the text around it and sits on the same baseline.
 */
export default function BrandName({ className }: { className?: string }) {
  return (
    <span className={className ? `brand-word ${className}` : "brand-word"}>
      <svg
        viewBox={VIEW_BOX}
        role="img"
        aria-label="Dhan Shree Chem"
        style={{
          width: `${G.w / 1000}em`,
          height: `${G.h / 1000}em`,
          verticalAlign: `${-(G.y + G.h) / 1000}em`,
        }}
      >
        <path className="brand-word-cap" d={G.caps} />
        <path className="brand-word-rest" d={G.rest} />
      </svg>
    </span>
  );
}

/** Full-width version for the footer. */
export function BrandWordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={VIEW_BOX} className={className} aria-hidden="true">
      <path className="brand-word-cap" d={G.caps} />
      <path className="brand-word-rest" d={G.rest} />
    </svg>
  );
}
