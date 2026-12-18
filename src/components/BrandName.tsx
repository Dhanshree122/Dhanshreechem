import { Fragment } from "react";

const WORDS = ["Dhan", "Shree", "Chem"];

/**
 * The company name as the brand writes it: Old English blackletter,
 * red capitals (D, S, C) and yellow lowercase, matching the logo.
 */
export default function BrandName({ className }: { className?: string }) {
  return (
    <span className={className ? `brand-word ${className}` : "brand-word"}>
      {WORDS.map((w, i) => (
        <Fragment key={w}>
          {i > 0 && " "}
          <span className="brand-word-cap">{w[0]}</span>
          {w.slice(1)}
        </Fragment>
      ))}
    </span>
  );
}

/** The same colouring for SVG text, e.g. the footer wordmark. */
export function BrandNameTspans() {
  return (
    <>
      {WORDS.map((w, i) => (
        <Fragment key={w}>
          <tspan fill="#d90404">{(i > 0 ? " " : "") + w[0]}</tspan>
          <tspan fill="#f5c62c">{w.slice(1)}</tspan>
        </Fragment>
      ))}
    </>
  );
}
