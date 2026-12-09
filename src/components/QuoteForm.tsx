"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { site, waHref } from "@/lib/site";

const INTEREST_OPTIONS = [
  "Glycols",
  "Confectionery products",
  "Industrial chemicals & solvents",
  "Multiple / other",
] as const;

function resolveInitialInterest(preset: string | null): string {
  if (!preset) return INTEREST_OPTIONS[0];
  const lower = preset.toLowerCase();
  if (lower.includes("glycol") || lower.includes("meg") || lower.includes("deg") || lower.includes("teg")) {
    return "Glycols";
  }
  if (lower.includes("confectionery") || lower.includes("glucose") || lower.includes("starch")) {
    return "Confectionery products";
  }
  if (lower.includes("industrial") || lower.includes("solvent") || lower.includes("allied")) {
    return "Industrial chemicals & solvents";
  }
  return "Multiple / other";
}

type Channel = "whatsapp" | "email";

export default function QuoteForm() {
  const params = useSearchParams();
  const preset = params.get("product");

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState(() => resolveInitialInterest(preset));
  const [message, setMessage] = useState(() =>
    preset ? `Interested in ${preset}. Please share grade availability, packing options and pricing.` : "",
  );
  const [sent, setSent] = useState<Channel | null>(null);

  const buildBody = () =>
    [
      "Supply Enquiry — Dhan Shree Chem website",
      "",
      `Full name: ${name}`,
      company ? `Company: ${company}` : null,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Product interest: ${interest}`,
      "",
      `Message:\n${message}`,
    ]
      .filter((line) => line !== null)
      .join("\n");

  const dispatch = (channel: Channel) => {
    const body = buildBody();
    if (channel === "whatsapp") {
      window.open(waHref(body), "_blank", "noopener,noreferrer");
    } else {
      const subject = `Supply enquiry — ${interest}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    setSent(channel);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    dispatch("whatsapp");
  };

  if (sent) {
    return (
      <div className="cform cform-done rounded-xl">
        <span className="mono cform-eyebrow">Enquiry ready</span>
        <h3 className="cform-title">
          Thank you, <em>{name.split(" ")[0] || "there"}.</em>
        </h3>
        <p className="cform-sub">
          Your enquiry has been prepared in {sent === "whatsapp" ? "WhatsApp" : "your email app"} — press{" "}
          <strong>Send</strong> there and our team will respond with availability and packing guidance.
        </p>
        <div className="cform-actions">
          <button
            type="button"
            className="btn btn-ink btn-sm"
            onClick={() => dispatch(sent === "whatsapp" ? "email" : "whatsapp")}
          >
            <span>{sent === "whatsapp" ? "Send by email instead" : "Send on WhatsApp instead"}</span>
          </button>
          <button type="button" className="link-arrow cform-reset" onClick={() => setSent(null)}>
            Edit enquiry <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="cform rounded-xl" onSubmit={onSubmit}>
      <div className="cform-head">
        <h3 className="cform-title">Supply enquiry</h3>
        <p className="cform-sub">Share the product, volume and delivery city for a faster response.</p>
      </div>

      <div className="cform-row">
        <div className="cfield">
          <label htmlFor="c-name">Full name</label>
          <input
            id="c-name"
            name="name"
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="cfield">
          <label htmlFor="c-company">Company</label>
          <input
            id="c-company"
            name="company"
            placeholder="Organisation"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
      </div>

      <div className="cform-row">
        <div className="cfield">
          <label htmlFor="c-email">Email</label>
          <input
            id="c-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="cfield">
          <label htmlFor="c-phone">Phone</label>
          <input
            id="c-phone"
            name="phone"
            required
            placeholder="+91 ..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>

      <div className="cfield">
        <label htmlFor="c-interest">Product interest</label>
        <select
          id="c-interest"
          name="interest"
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
        >
          {INTEREST_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="cfield">
        <label htmlFor="c-message">Message</label>
        <textarea
          id="c-message"
          name="message"
          required
          rows={4}
          placeholder="Grade, monthly volume, packing preference, delivery city..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div className="cform-actions">
        <button className="btn btn-ink" type="submit">
          <span>Send enquiry</span>
        </button>
        <button
          type="button"
          className="link-arrow cform-alt"
          onClick={(e) => {
            const form = e.currentTarget.closest("form");
            if (form && !form.reportValidity()) return;
            dispatch("email");
          }}
        >
          Send via email <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
