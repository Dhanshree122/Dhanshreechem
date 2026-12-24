# Dhan Shree Chem — website (Option B "Liquid Gold")

Next.js 15 · GSAP (ScrollTrigger, SplitText) · Lenis smooth scroll · Three.js / React Three Fiber.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Brand

| Token | Hex | Use |
|---|---|---|
| Gold | `#F5C62C` | Hero liquid, highlights, primary buttons, numbers |
| Red | `#D90404` | Sparingly: hover fills, accents, oxygen atoms, paper-section italics |
| Navy (3rd) | `#0B1626` | Page background |
| Paper | `#F4F1EA` | Light sections |

Fonts: Inter Tight (display/body), Instrument Serif italic (accents), JetBrains Mono (labels).

## What is where

- `src/components/three/LiquidGold.tsx` — molten-gold WebGL shader in the home hero (reacts to the pointer).
- `src/components/three/Molecule.tsx` + `src/lib/molecules.ts` — live 3D molecules (MEG, DEG, TEG, glucose, starch, aromatic solvent).
- `src/components/Transition.tsx` — gold "pour" page transition; use `TLink` for internal links.
- `src/components/Loader.tsx` — hexagon filling with liquid, first visit per tab session.
- `src/components/Motion.tsx` — text reveals, scroll-lit text, counters, magnetic buttons, marquee.
- `src/lib/site.ts` — **contact details and form endpoint (fill these in)**.
- `src/lib/products.ts` — product catalogue.

## Contact, WhatsApp, form, map

- All contact details live in `src/lib/site.ts` (phones, email, WhatsApp number, address, map query).
- The quote form posts to `/api/enquiry`, which emails the enquiry to the owner and a confirmation to the customer (`src/lib/mail.ts`). It needs the `SMTP_*` settings from `.env.example`, in `.env.local` and in the hosting dashboard, and a host that runs Node (not a static export).
- "Send on WhatsApp" opens a ready-to-send enquiry to `site.whatsapp` and needs no server.
- The Contact page embeds Google Maps for `site.mapQuery`, with a "Get directions" link.
- Logo: `public/brand/logo.png` (transparent cut-out of the client's logo); app icon: `src/app/icon.png`.

## Optional next

1. A vector (SVG) version of the logo for the sharpest result at large sizes.
2. Photography — suggested prompts (navy/gold grade, shallow depth of field):
   - "Macro of golden viscous liquid glucose pouring in slow motion, dark navy background, studio rim light, 8k"
   - "Row of blue HDPE chemical drums in a clean warehouse, cinematic low angle, navy and amber grade"
   - "Fine white maize starch powder in raking light, dust particles, dark background"
   - "Clear glycol in laboratory glassware, gold back light, minimal, navy backdrop"
