"use server";

import { site } from "@/content";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; fields: string[] }
  | { status: "mailto"; href: string }
  | { status: "error" };

const MAX = { short: 200, message: 5000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(form: FormData, key: string, max = MAX.short) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escape(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/**
 * Checks the Cloudflare Turnstile token when both keys are set. A clear "no" from Cloudflare blocks
 * the message; if Cloudflare can't be reached the message still goes out, so no lead is lost.
 */
async function humanCheck(form: FormData) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return true;
  const token = text(form, "cf-turnstile-response", 2048);
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(5_000),
    });
    const out = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!out.success) console.warn("Contact form: Turnstile rejected", out["error-codes"]);
    return !!out.success;
  } catch (err) {
    console.error("Contact form: Turnstile unreachable, letting the message through", err);
    return true;
  }
}

/** Sends the contact form through Resend. Without a key it hands the visitor a ready mail draft instead. */
export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never see or fill this field.
  if (text(form, "company_url")) return { status: "sent" };

  const data = {
    name: text(form, "name"),
    company: text(form, "company"),
    email: text(form, "email"),
    phone: text(form, "phone"),
    website: text(form, "website"),
    need: form.getAll("need").filter((v): v is string => typeof v === "string").slice(0, 10).join(", "),
    budget: text(form, "budget"),
    message: text(form, "message", MAX.message),
  };

  const invalid: string[] = [];
  if (!data.name) invalid.push("name");
  if (!EMAIL.test(data.email)) invalid.push("email");
  if (invalid.length) return { status: "invalid", fields: invalid };
  if (!(await humanCheck(form))) return { status: "error" };

  const rows: [string, string][] = [
    ["Name", data.name],
    ["Company", data.company],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Website or Instagram", data.website],
    ["Needs", data.need],
    ["Monthly budget", data.budget],
    ["Message", data.message],
  ];
  const filled = rows.filter(([, v]) => v);
  const subject = `New project enquiry from ${data.name}${data.company ? ` (${data.company})` : ""}`;
  const plain = filled.map(([k, v]) => `${k}: ${v}`).join("\n");

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    const href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plain)}`;
    return { status: "mailto", href };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Cnncted website <website@cnnctedmedia.com>",
        to: (process.env.CONTACT_TO ?? site.email).split(",").map((s) => s.trim()),
        reply_to: data.email,
        subject,
        text: plain,
        html: `<table cellpadding="6" style="font-family:sans-serif;font-size:15px">${filled
          .map(([k, v]) => `<tr><td style="color:#5f625b;vertical-align:top">${k}</td><td>${escape(v).replace(/\n/g, "<br>")}</td></tr>`)
          .join("")}</table>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("Contact form: Resend answered", res.status, await res.text().catch(() => ""));
      return { status: "error" };
    }
    return { status: "sent" };
  } catch (err) {
    console.error("Contact form: sending failed", err);
    return { status: "error" };
  }
}
