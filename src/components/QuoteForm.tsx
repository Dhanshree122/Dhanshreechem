"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { INTEREST_OPTIONS, LIMITS } from "@/lib/enquiry";
import { waHref } from "@/lib/site";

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

type Status = "idle" | "sending" | "sent" | "whatsapp";

const ERRORS: Record<string, string> = {
  invalid: "Please check your email address and the other details, then try again.",
  rate: "Too many enquiries were sent just now. Please wait a few minutes, or use WhatsApp.",
};
const DEFAULT_ERROR = "Sorry, your enquiry could not be sent. Please try again, or send it on WhatsApp.";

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
  const [status, setStatus] = useState<Status>("idle");
  const [confirmed, setConfirmed] = useState(true);
  const [error, setError] = useState("");
  const trap = useRef<HTMLInputElement>(null);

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

  const sendWhatsApp = () => {
    window.open(waHref(buildBody()), "_blank", "noopener,noreferrer");
    setStatus("whatsapp");
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, company, email, phone, interest, message, website: trap.current?.value ?? "" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setConfirmed(data.confirmed);
      setStatus("sent");
    } catch (err) {
      setError((err instanceof Error && ERRORS[err.message]) || DEFAULT_ERROR);
      setStatus("idle");
    }
  };

  if (status === "sent" || status === "whatsapp") {
    const emailed = status === "sent";
    return (
      <div className="cform cform-done rounded-xl" role="status">
        <span className="mono cform-eyebrow">{emailed ? "Enquiry sent" : "Enquiry ready"}</span>
        <h3 className="cform-title">
          Thank you, <em>{name.split(" ")[0] || "there"}.</em>
        </h3>
        <p className="cform-sub">
          {!emailed ? (
            <>
              Your enquiry has been prepared in WhatsApp — press <strong>Send</strong> there and our team will respond
              with availability and packing guidance.
            </>
          ) : confirmed ? (
            <>
              We have received your enquiry and sent a confirmation to <strong>{email}</strong>. If you do not see it,
              please check your spam folder.
            </>
          ) : (
            <>
              We have received your enquiry, but the confirmation to <strong>{email}</strong> could not be sent. We will
              contact you on <strong>{phone}</strong>.
            </>
          )}
        </p>
        <div className="cform-actions">
          <button type="button" className="link-arrow cform-reset" onClick={() => setStatus("idle")}>
            {emailed ? "Send another enquiry" : "Edit enquiry"} <span aria-hidden="true">→</span>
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
            maxLength={LIMITS.name}
            autoComplete="name"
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
            maxLength={LIMITS.company}
            autoComplete="organization"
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
            maxLength={LIMITS.email}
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
            type="tel"
            maxLength={LIMITS.phone}
            autoComplete="tel"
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
          maxLength={LIMITS.message}
          placeholder="Grade, monthly volume, packing preference, delivery city..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      {/* Hidden from people; bots fill it in and are ignored by the server */}
      <div className="cform-trap" aria-hidden="true">
        <label htmlFor="c-website">Website</label>
        <input ref={trap} id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <p className="cform-error" role="alert">
          {error}
        </p>
      )}

      <div className="cform-actions">
        <button className="btn btn-ink" type="submit" disabled={status === "sending"}>
          <span>{status === "sending" ? "Sending..." : "Send enquiry"}</span>
        </button>
        <button
          type="button"
          className="link-arrow cform-alt"
          onClick={(e) => {
            const form = e.currentTarget.closest("form");
            if (form && !form.reportValidity()) return;
            sendWhatsApp();
          }}
        >
          Send on WhatsApp <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
