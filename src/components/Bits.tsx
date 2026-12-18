import HexLogo from "./HexLogo";

/** "(02) — Portfolio" marker that sits in the first three grid columns of a section. */
export function SectionLabel({ n, children, className = "" }: { n?: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`sec-label ${className}`}>
      {n && <span className="sec-n">({n})</span>}
      <span className="sec-rule" />
      <span>{children}</span>
    </p>
  );
}

/** Rotating circular seal with the DSC mark in the middle. */
export function Seal({ text = "Purity you trust • Dealer of chemicals • Since 2013 • ", className = "" }: { text?: string; className?: string }) {
  return (
    <div className={`seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="seal-ring">
        <defs>
          <path id="seal-circle" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
        </defs>
        <text>
          <textPath href="#seal-circle" textLength="488">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <div className="seal-mark">
        <HexLogo size={72} />
      </div>
    </div>
  );
}

/** Corner crop marks, like a lab viewfinder, around any block. */
export function CropMarks() {
  return (
    <span className="crop" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

/** Three-hexagon silhouette from the logo, drawn as line art. */
export function HexCluster({ className = "" }: { className?: string }) {
  const hex = (cx: number, cy: number) => {
    const r = 50;
    const pts = [0, 1, 2, 3, 4, 5]
      .map((k) => {
        const a = ((60 * k - 90) * Math.PI) / 180;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      })
      .join(" ");
    return <polygon points={pts} />;
  };
  const w = 50 * Math.sqrt(3);
  return (
    <svg viewBox="-10 -10 220 200" className={`hexcluster ${className}`} aria-hidden="true">
      <g>
        {hex(100, 50)}
        {hex(100, 125)}
        {hex(100 - w / 2 - 0.1, 162.5)}
        {hex(100 + w / 2 + 0.1, 162.5)}
      </g>
    </svg>
  );
}
