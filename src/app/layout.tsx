import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Instrument_Serif, UnifrakturMaguntia } from "next/font/google";
import { site } from "@/lib/site";
import SmoothScroll from "@/components/SmoothScroll";
import { TransitionProvider } from "@/components/Transition";
import Loader from "@/components/Loader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ScrollProgress from "@/components/ScrollProgress";
import GridLines from "@/components/GridLines";
import "./globals.css";

// Archivo's width axis gives the expanded, industrial display cut.
const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans-face", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif-face", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-face", display: "swap" });
// Old English blackletter for the company name, as in the brand artwork.
const blackletter = UnifrakturMaguntia({ subsets: ["latin"], weight: "400", variable: "--font-blackletter-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    type: "website",
    siteName: site.name,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: `${site.name} — ${site.tagline}`, description: site.description },
};

// Business details for Google (name, address, phone, what is sold).
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.name,
  description: site.description,
  url: site.url,
  logo: `${site.url}/brand/logo.png`,
  image: `${site.url}/brand/logo.png`,
  email: site.email,
  telephone: site.phones.map((p) => p.replace(/\s/g, "")),
  foundingDate: String(site.founded),
  address: {
    "@type": "PostalAddress",
    streetAddress: "502, Paradise Tower, Misquita Nagar, Vidya Nagar Road, Dahisar (East)",
    addressLocality: "Mumbai",
    postalCode: "400068",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  areaServed: "IN",
  knowsAbout: ["Mono Ethylene Glycol", "Di Ethylene Glycol", "Tri Ethylene Glycol", "Liquid Glucose", "Maize Starch Powder", "Industrial solvents"],
};

export const viewport: Viewport = { themeColor: "#000000" };

// Runs before paint: decide whether the intro loader plays (first visit per tab session only).
const bootScript = `try{var d=document.documentElement;if(sessionStorage.getItem('dsc-loaded')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('dsc-seen')}else{d.classList.add('is-loading')}}catch(e){document.documentElement.classList.add('dsc-seen')}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable} ${blackletter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }} />
      </head>
      <body>
        <SmoothScroll />
        <TransitionProvider>
          <Loader />
          <Header />
          <main>{children}</main>
          <Footer />
        </TransitionProvider>
        <GridLines />
        <ScrollProgress />
        <WhatsAppButton />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
