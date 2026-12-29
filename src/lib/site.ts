export const site = {
  /** Public address of the live site. Set NEXT_PUBLIC_SITE_URL when deploying (e.g. https://www.yourdomain.com). */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  name: "Dhan Shree Chem",
  tagline: "Purity You Trust",
  descriptor: "Dealer of Chemicals",
  city: "Mumbai · India",
  founded: 2013,
  description:
    "Dhan Shree Chem distributes glycols, confectionery ingredients and industrial solvents from Mumbai — ethical sourcing, responsive delivery and packing built for Indian industry.",
  contactPerson: "Ankit Rabadia",
  email: "dhanshreechem@hotmail.com",
  /** All public email addresses (the first is the main one, used by the quote form) */
  emails: ["dhanshreechem@hotmail.com", "info@dhanshreechem.in"],
  phones: ["+91 98921 25015", "+91 98205 58807"],
  /** WhatsApp number in international format, digits only (same line as phones[0]) */
  whatsapp: "919892125015",
  addressLines: [
    "502, Paradise Tower, Misquitta Nagar",
    "Vidya Mandir Road, Dahisar (East)",
    "Mumbai 400 068, Maharashtra, India",
  ],
  mapQuery: "Paradise Tower, Misquitta Nagar, Vidya Mandir Road, Dahisar East, Mumbai 400068",
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "Products" },
  { href: "/why-us", label: "Why Us" },
  { href: "/contact", label: "Contact" },
];

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;

export const waHref = (text = "Hello Dhan Shree Chem, I would like to enquire about your products.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const mapEmbedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=16&output=embed`;
export const mapDirectionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}`;
