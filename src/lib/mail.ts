import "server-only";
import nodemailer from "nodemailer";
import type { Enquiry } from "./enquiry";
import { site } from "./site";

const LOCAL = ["localhost", "127.0.0.1", "::1"];

/** Mail settings come from the environment (see .env.example). Null when they are not filled in. */
function mailConfig() {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass, SMTP_PORT, MAIL_FROM, MAIL_TO } = process.env;
  if (!host || !user || !pass) return null;
  const port = Number(SMTP_PORT) || 465;
  return {
    transport: {
      host,
      port,
      secure: port === 465,
      // Never send the mailbox password unencrypted, except to a test server on this machine.
      requireTLS: port !== 465 && !LOCAL.includes(host),
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    },
    from: { name: site.name, address: MAIL_FROM || user },
    to: MAIL_TO ? MAIL_TO.split(",").map((a) => a.trim()).filter(Boolean) : site.emails,
  };
}

export const isMailConfigured = () => mailConfig() !== null;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Email apps ignore stylesheets, so everything is inline. */
function layout(body: string) {
  const name = site.name
    .split(" ")
    .map((w) => `<span style="color:#f5c62c">${w[0]}</span><span style="color:#e02020">${w.slice(1)}</span>`)
    .join(" ");
  return `<!DOCTYPE html><html><body style="margin:0;padding:24px 12px;background:#f2f2f2;font-family:Arial,Helvetica,sans-serif;color:#0b0b0b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#000000;padding:22px 28px;font-family:'Old English Text MT',Georgia,serif;font-size:28px">${name}
<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;color:#ffffff;padding-top:4px">${esc(site.descriptor.toUpperCase())}</div></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="border-top:3px solid #f5c62c;padding:18px 28px;font-size:12px;line-height:1.6;color:#555555">${site.addressLines.map(esc).join(",<br>")}.<br>${site.phones.map(esc).join(" &nbsp;|&nbsp; ")}<br>${site.emails.map(esc).join(" &nbsp;|&nbsp; ")}</td></tr>
</table></td></tr></table></body></html>`;
}

function ownerMail(e: Enquiry) {
  const rows: [string, string][] = [
    ["Full name", e.name],
    ["Company", e.company || "-"],
    ["Email", e.email],
    ["Phone", e.phone],
    ["Product interest", e.interest],
  ];
  return {
    subject: `New enquiry: ${e.interest} - ${e.name}`,
    text: ["New enquiry from the website", "", ...rows.map(([k, v]) => `${k}: ${v}`), "", "Message:", e.message, "", "Reply to this email to answer the customer directly."].join("\n"),
    html: layout(
      `<h2 style="margin:0 0 16px;font-size:20px">New enquiry from the website</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">${rows
        .map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #e6e6e6;color:#666666;width:140px">${k}</td><td style="padding:8px 0;border-bottom:1px solid #e6e6e6"><strong>${esc(v)}</strong></td></tr>`)
        .join("")}</table>
<p style="margin:20px 0 6px;color:#666666">Message</p>
<div style="background:#f2f2f2;padding:14px 16px;white-space:pre-wrap">${esc(e.message)}</div>
<p style="margin:20px 0 0;color:#666666;font-size:13px">Reply to this email to answer the customer directly.</p>`,
    ),
  };
}

/**
 * The confirmation goes to whatever address was typed in, so it must not carry the visitor's own text:
 * otherwise the form could be used to send somebody else's message from our mailbox.
 */
function customerMail(e: Enquiry) {
  const greeting = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]{0,59}$/u.test(e.name) && !/\.\p{L}/u.test(e.name) ? e.name : "Sir / Madam";
  const lines = [
    `Thank you for contacting ${site.name}. We have received your enquiry about: ${e.interest}.`,
    "Our team will get back to you with grade availability, packing options and dispatch timelines.",
    `If it is urgent, please call or WhatsApp us on ${site.phones[0]}.`,
  ];
  return {
    subject: `We have received your enquiry - ${site.name}`,
    text: [`Dear ${greeting},`, "", ...lines.flatMap((l) => [l, ""]), "Regards,", site.contactPerson, site.name, "", "If you did not send this enquiry, please ignore this email."].join("\n"),
    html: layout(
      `<p style="margin:0 0 14px">Dear ${esc(greeting)},</p>${lines.map((l) => `<p style="margin:0 0 14px">${esc(l)}</p>`).join("")}
<p style="margin:22px 0 0">Regards,<br><strong>${esc(site.contactPerson)}</strong><br>${esc(site.name)}</p>
<p style="margin:22px 0 0;font-size:12px;color:#777777">If you did not send this enquiry, please ignore this email.</p>`,
    ),
  };
}

/**
 * Emails the owner, then the customer. Throws if the owner's copy fails, because the enquiry would be lost.
 * A failed confirmation (for example a mistyped address) is only reported back as `confirmed: false`.
 */
export async function sendEnquiry(e: Enquiry): Promise<{ confirmed: boolean }> {
  const cfg = mailConfig();
  if (!cfg) throw new Error("Mail is not configured");
  const transport = nodemailer.createTransport(cfg.transport);
  try {
    await transport.sendMail({ from: cfg.from, to: cfg.to, replyTo: { name: e.name, address: e.email }, ...ownerMail(e) });
    try {
      await transport.sendMail({
        from: cfg.from,
        to: e.email,
        replyTo: site.email,
        headers: { "Auto-Submitted": "auto-replied" },
        ...customerMail(e),
      });
      return { confirmed: true };
    } catch (err) {
      console.error("Enquiry confirmation failed:", err instanceof Error ? err.message : err);
      return { confirmed: false };
    }
  } finally {
    transport.close();
  }
}
