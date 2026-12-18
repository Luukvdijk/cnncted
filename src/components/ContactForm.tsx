"use client";

import { startTransition, useActionState, useEffect, useId, useRef } from "react";
import { sendContact, type ContactState } from "@/app/[lang]/contact/actions";
import type { Dictionary } from "@/content";

export function ContactForm({ t }: { t: Dictionary["contact"] }) {
  const [state, send, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const result = useRef<HTMLDivElement>(null);

  // No mail service configured: hand the visitor a ready-made email.
  useEffect(() => {
    if (state.status === "mailto") window.location.href = state.href;
    if (state.status !== "idle" && state.status !== "invalid") result.current?.focus();
  }, [state]);

  if (state.status === "sent" || state.status === "mailto") {
    const copy = state.status === "sent" ? t.sent : t.mailto;
    return (
      <div ref={result} tabIndex={-1} role="status" className="on-lime rounded-[1.5rem] bg-lime p-8 outline-none md:p-12">
        <p className="h2 text-[clamp(2.4rem,5vw,4.5rem)]">
          {copy.title}
          <span className="dot" aria-hidden="true" />
        </p>
        <p className="lead mt-5 max-w-md">{copy.text}</p>
        {state.status === "mailto" && (
          <a href={state.href} className="btn btn-ink mt-8">
            <span className="btn-dot" aria-hidden="true" />
            <span>{t.mailto.button}</span>
          </a>
        )}
      </div>
    );
  }

  const invalid = state.status === "invalid" ? state.fields : [];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => send(data));
      }}
      aria-busy={pending}
      className="grid gap-10"
    >
      <div className="grid gap-10 sm:grid-cols-2 sm:gap-8">
        <Field label={t.fields.name} name="name" autoComplete="name" required error={invalid.includes("name") ? t.invalid.name : undefined} />
        <Field label={t.fields.company} name="company" autoComplete="organization" />
        <Field
          label={t.fields.email}
          name="email"
          type="email"
          autoComplete="email"
          required
          error={invalid.includes("email") ? t.invalid.email : undefined}
        />
        <Field label={t.fields.phone} name="phone" type="tel" autoComplete="tel" />
        <div className="sm:col-span-2">
          <Field label={t.fields.website} name="website" />
        </div>
      </div>

      {/* Honeypot for bots: hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Choices legend={t.fields.need} name="need" options={t.needs} type="checkbox" />
      <Choices legend={t.fields.budget} name="budget" options={t.budgets} type="radio" />
      <Choices legend={t.fields.timing} name="timing" options={t.timings} type="radio" />

      <div className="grid gap-2">
        <label htmlFor="contact-message" className="meta text-base">
          {t.fields.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          maxLength={5000}
          placeholder={t.fields.messagePlaceholder}
          className="resize-none border-b-2 border-ink bg-transparent pb-3 text-[1.3rem] font-medium tracking-[-0.02em] outline-none placeholder:text-grey/60 focus:border-lime-deep"
        />
      </div>

      <Choices legend={t.fields.source} name="source" options={t.sources} type="radio" />

      {state.status === "error" && (
        <div ref={result} tabIndex={-1} role="alert" className="rounded-[1rem] border-2 border-ink p-5 font-semibold outline-none">
          {t.error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={pending} className="btn btn-ink text-lg disabled:cursor-wait disabled:opacity-70">
          <span className={`btn-dot ${pending ? "animate-pulse" : ""}`} aria-hidden="true" />
          <span>{pending ? t.sending : t.send}</span>
        </button>
        <p className="meta">{t.privacy}</p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
}) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="meta text-base">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        maxLength={200}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="border-b-2 border-ink bg-transparent pb-3 text-[1.3rem] font-medium tracking-[-0.02em] outline-none focus:border-lime-deep aria-invalid:border-[#c0261d]"
      />
      {error && (
        <p id={`${id}-error`} className="text-[0.95rem] font-semibold text-[#c0261d]">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({
  legend,
  name,
  options,
  type,
}: {
  legend: string;
  name: string;
  options: string[];
  type: "checkbox" | "radio";
}) {
  return (
    <fieldset>
      <legend className="meta text-base">{legend}</legend>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label key={option} className="cursor-pointer">
            <input type={type} name={name} value={option} className="peer sr-only" />
            <span className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-line px-4 py-2.5 text-[0.95rem] font-semibold transition-colors duration-300 peer-checked:border-ink peer-checked:bg-lime peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink hover:border-ink">
              {option}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
