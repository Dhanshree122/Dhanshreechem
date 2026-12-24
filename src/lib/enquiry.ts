/** Shared by the quote form and the /api/enquiry route. */
export const INTEREST_OPTIONS = [
  "Glycols",
  "Confectionery products",
  "Industrial chemicals & solvents",
  "Multiple / other",
] as const;

export type Enquiry = {
  name: string;
  company: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
};

/** Longest accepted value per field, enforced in the form and again on the server. */
export const LIMITS: Record<keyof Enquiry, number> = {
  name: 100,
  company: 150,
  email: 200,
  phone: 40,
  interest: 60,
  message: 4000,
};

/** One plain address only: no spaces, commas or angle brackets, so it can never become a list. */
const EMAIL = /^[^\s@,;<>"()[\]\\:]+@[^\s@,;<>"()[\]\\:]+\.[a-z0-9-]{2,}$/i;

/** Returns a clean enquiry, or null when something required is missing or malformed. */
export function parseEnquiry(input: unknown): Enquiry | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = input as Record<string, unknown>;
  const out = {} as Enquiry;
  for (const key of Object.keys(LIMITS) as (keyof Enquiry)[]) {
    const value = raw[key] ?? "";
    if (typeof value !== "string" || value.length > LIMITS[key]) return null;
    // Only the message may span several lines.
    out[key] = (key === "message" ? value : value.replace(/[\r\n\t]+/g, " ")).trim();
  }
  if (!out.name || !out.phone || !out.message || !EMAIL.test(out.email)) return null;
  if (!(INTEREST_OPTIONS as readonly string[]).includes(out.interest)) return null;
  return out;
}
