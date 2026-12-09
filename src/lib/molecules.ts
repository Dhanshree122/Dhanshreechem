// Ball-and-stick geometry for the molecules shown on the site.
// Coordinates are stylised (not crystallographic) but the atoms and bonds are real.

export type El = "C" | "O" | "H";
export type Vec3 = [number, number, number];
export type Atom = { el: El; p: Vec3 };
export type Mol = { atoms: Atom[]; bonds: [number, number][]; radius: number };
export type MoleculeKey = "meg" | "deg" | "teg" | "glucose" | "starch" | "toluene";

class Builder {
  atoms: Atom[] = [];
  bonds: [number, number][] = [];
  add(el: El, p: Vec3, bondTo?: number) {
    this.atoms.push({ el, p });
    const i = this.atoms.length - 1;
    if (bondTo !== undefined) this.bonds.push([bondTo, i]);
    return i;
  }
  bond(a: number, b: number) {
    this.bonds.push([a, b]);
  }
  done(): Mol {
    const n = this.atoms.length;
    const c = this.atoms.reduce<Vec3>(
      (s, a) => [s[0] + a.p[0] / n, s[1] + a.p[1] / n, s[2] + a.p[2] / n],
      [0, 0, 0],
    );
    let radius = 0;
    for (const a of this.atoms) {
      a.p = [a.p[0] - c[0], a.p[1] - c[1], a.p[2] - c[2]];
      radius = Math.max(radius, Math.hypot(...a.p));
    }
    return { atoms: this.atoms, bonds: this.bonds, radius };
  }
}

/** Zig-zag chain such as HO–CH2–CH2–O–…–OH */
function chain(seq: ("C" | "O")[]): Mol {
  const b = new Builder();
  const step = 1.25;
  const idx: number[] = [];
  seq.forEach((el, i) => {
    const y = i % 2 ? 0.42 : -0.42;
    idx.push(b.add(el, [i * step, y, 0], i > 0 ? idx[i - 1] : undefined));
  });
  seq.forEach((el, i) => {
    const [x, y] = b.atoms[idx[i]].p;
    const dir = i % 2 ? 1 : -1;
    if (el === "C") {
      b.add("H", [x, y + dir * 0.55, 0.85], idx[i]);
      b.add("H", [x, y + dir * 0.55, -0.85], idx[i]);
    } else if (i === 0 || i === seq.length - 1) {
      b.add("H", [x + (i === 0 ? -0.75 : 0.75), y + dir * 0.5, 0], idx[i]);
    }
  });
  return b.done();
}

const deg = (a: number) => (a * Math.PI) / 180;

/** Glucose ring (pyranose). Ring order: O5, C1, C2, C3, C4, C5. */
function pyranose(
  b: Builder,
  center: [number, number],
  rot: number,
  skip: { c1?: boolean; c4?: boolean } = {},
) {
  const R = 1.45;
  const base = [90, 30, -30, -90, -150, 150];
  const ring = base.map((a, i) => {
    const ang = deg(a + rot);
    const z = i % 2 ? 0.25 : -0.25;
    return b.add(i === 0 ? "O" : "C", [
      center[0] + Math.cos(ang) * R,
      center[1] + Math.sin(ang) * R,
      z,
    ]);
  });
  ring.forEach((r, i) => b.bond(r, ring[(i + 1) % 6]));

  const radial = (i: number): [number, number] => {
    const ang = deg(base[i] + rot);
    return [Math.cos(ang), Math.sin(ang)];
  };

  // substituents on C1..C5
  for (let i = 1; i <= 5; i++) {
    if ((i === 1 && skip.c1) || (i === 4 && skip.c4)) continue;
    const [rx, ry] = radial(i);
    const p = b.atoms[ring[i]].p;
    const zSide = i % 2 ? 0.6 : -0.6;
    // ring hydrogen (axial-ish)
    b.add("H", [p[0] + rx * 0.45, p[1] + ry * 0.45, p[2] - zSide * 1.4], ring[i]);
    if (i === 5) {
      const c6 = b.add("C", [p[0] + rx * 1.3, p[1] + ry * 1.3, p[2] + zSide], ring[i]);
      const q = b.atoms[c6].p;
      const o6 = b.add("O", [q[0] + rx * 1.15, q[1] + ry * 1.15 + 0.3, q[2]], c6);
      b.add("H", [q[0] - 0.2, q[1] + 0.3, q[2] + 0.85], c6);
      b.add("H", [q[0] + 0.3, q[1] - 0.4, q[2] + 0.8], c6);
      const o = b.atoms[o6].p;
      b.add("H", [o[0] + rx * 0.7, o[1] + ry * 0.7, o[2] - 0.3], o6);
    } else {
      const o = b.add("O", [p[0] + rx * 1.3, p[1] + ry * 1.3, p[2] + zSide], ring[i]);
      const q = b.atoms[o].p;
      b.add("H", [q[0] + rx * 0.7, q[1] + ry * 0.7, q[2] + zSide * 0.6], o);
    }
  }
  return ring;
}

function glucose(): Mol {
  const b = new Builder();
  pyranose(b, [0, 0], 0);
  return b.done();
}

function starch(): Mol {
  const b = new Builder();
  const a = pyranose(b, [-1.95, 0.3], 120, { c4: true });
  const c = pyranose(b, [1.95, 0.3], 180, { c1: true });
  const bridge = b.add("O", [0, -0.95, 0]);
  b.bond(a[4], bridge);
  b.bond(c[1], bridge);
  return b.done();
}

function toluene(): Mol {
  const b = new Builder();
  const R = 1.4;
  const ring = [0, 1, 2, 3, 4, 5].map((k) => {
    const ang = deg(90 + k * 60);
    return b.add("C", [Math.cos(ang) * R, Math.sin(ang) * R, 0]);
  });
  ring.forEach((r, i) => b.bond(r, ring[(i + 1) % 6]));
  ring.forEach((r, k) => {
    const ang = deg(90 + k * 60);
    const [cx, cy] = [Math.cos(ang), Math.sin(ang)];
    if (k === 0) {
      const m = b.add("C", [cx * 2.85, cy * 2.85, 0], r);
      const p = b.atoms[m].p;
      b.add("H", [p[0], p[1] + 0.75, 0.55], m);
      b.add("H", [p[0] - 0.65, p[1] + 0.35, -0.6], m);
      b.add("H", [p[0] + 0.65, p[1] + 0.35, -0.6], m);
    } else {
      b.add("H", [cx * 2.45, cy * 2.45, 0], r);
    }
  });
  return b.done();
}

export const molecules: Record<MoleculeKey, Mol> = {
  meg: chain(["O", "C", "C", "O"]),
  deg: chain(["O", "C", "C", "O", "C", "C", "O"]),
  teg: chain(["O", "C", "C", "O", "C", "C", "O", "C", "C", "O"]),
  glucose: glucose(),
  starch: starch(),
  toluene: toluene(),
};

export const moleculeLabel: Record<MoleculeKey, { name: string; formula: string }> = {
  meg: { name: "Mono Ethylene Glycol", formula: "C₂H₆O₂" },
  deg: { name: "Di Ethylene Glycol", formula: "C₄H₁₀O₃" },
  teg: { name: "Tri Ethylene Glycol", formula: "C₆H₁₄O₄" },
  glucose: { name: "D-Glucose", formula: "C₆H₁₂O₆" },
  starch: { name: "Starch · α-1,4 link", formula: "(C₆H₁₀O₅)ₙ" },
  toluene: { name: "Aromatic solvent", formula: "C₇H₈" },
};
