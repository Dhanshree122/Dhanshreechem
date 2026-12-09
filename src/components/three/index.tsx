"use client";

import dynamic from "next/dynamic";

// WebGL only runs in the browser; these wrappers keep it out of the server render.
export const Molecule = dynamic(() => import("./Molecule"), { ssr: false });
