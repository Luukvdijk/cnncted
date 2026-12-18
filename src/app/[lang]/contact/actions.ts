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
    timing: text(form, "timing"),
    source: text(form, "source"),
    message: text(form, "message", MAX.message),
  };

  const invalid: string[] = [];
  if (!data.name) invalid.push("name");
  if (!EMAIL.test(data.email)) invalid.push("email");
  if (invalid.length) return { status: "invalid", fields: invalid };

  const rows: [string, string][] = [
    ["Name", data.name],
    ["Company", data.company],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Website or Instagram", data.website],
    ["Needs", data.need],
    ["Monthly budget", data.budget],
    ["Start", data.timing],
    ["Found us via", data.source],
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
        from: process.env.CONTACT_FROM ?? "Cnncted website <website@luukvandijk.com>",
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
