"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import { sendContact, type ContactState } from "@/app/[lang]/contact/actions";
import type { Dictionary } from "@/content";
import { track } from "@/lib/track";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Errors = Partial<Record<"name" | "email", string>>;

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function ContactForm({ t }: { t: Dictionary["contact"] }) {
  const [state, send, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const result = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [shake, setShake] = useState(0);

  const check = (name: "name" | "email", value: string) => {
    if (name === "name") return value.trim() ? undefined : t.invalid.name;
    return EMAIL.test(value.trim()) ? undefined : t.invalid.email;
  };
  // Errors show when a field is left, never while typing in it.
  const onBlur = (name: "name" | "email") => (e: React.FocusEvent<HTMLInputElement>) =>
    setErrors((prev) => ({ ...prev, [name]: check(name, e.target.value) }));
  const clearOnInput = (name: "name" | "email") => () => errors[name] && setErrors((prev) => ({ ...prev, [name]: undefined }));

  // The server checks too: show its verdict the same way.
  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    if (state.status === "invalid") {
      setErrors({
        name: state.fields.includes("name") ? t.invalid.name : undefined,
        email: state.fields.includes("email") ? t.invalid.email : undefined,
      });
      setShake((n) => n + 1);
    }
  }

  useEffect(() => {
    if (state.status === "sent" || state.status === "mailto") track("generate_lead", { method: state.status === "sent" ? "form" : "email_draft" });
  }, [state.status]);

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
        <SourcePicker t={t} />
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const next: Errors = {
          name: check("name", String(data.get("name") ?? "")),
          email: check("email", String(data.get("email") ?? "")),
        };
        setErrors(next);
        if (next.name || next.email) {
          setShake((n) => n + 1);
          e.currentTarget.querySelector<HTMLInputElement>(`[name="${next.name ? "name" : "email"}"]`)?.focus();
          return;
        }
        startTransition(() => send(data));
      }}
      aria-busy={pending}
      className="grid gap-10"
    >
      <div className="grid gap-10 sm:grid-cols-2 sm:gap-8">
        <Field
          label={t.fields.name}
          name="name"
          autoComplete="name"
          required
          error={errors.name}
          shake={shake}
          onBlur={onBlur("name")}
          onInput={clearOnInput("name")}
        />
        <Field label={t.fields.company} name="company" autoComplete="organization" />
        <Field
          label={t.fields.email}
          name="email"
          type="email"
          autoComplete="email"
          required
          error={errors.email}
          shake={shake}
          onBlur={onBlur("email")}
          onInput={clearOnInput("email")}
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

      {TURNSTILE_KEY && <Turnstile siteKey={TURNSTILE_KEY} resetOn={state} />}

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
  shake = 0,
  onBlur,
  onInput,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
  shake?: number;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onInput?: () => void;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const hasError = !!error;
  // A light shake each time a submit finds this field invalid.
  useEffect(() => {
    if (!shake || !hasError || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.current?.animate(
      [{ translate: "0 0" }, { translate: "-4px 0" }, { translate: "4px 0" }, { translate: "-2px 0" }, { translate: "0 0" }],
      { duration: 300, easing: "ease-out" },
    );
  }, [shake, hasError]);
  return (
    <div ref={box} className="grid gap-2">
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
        onBlur={onBlur}
        onInput={onInput}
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

/**
 * Cloudflare Turnstile bot check. Invisible unless Cloudflare wants an extra click; it puts its
 * token in a hidden `cf-turnstile-response` input inside the form. Tokens are single use, so the
 * widget resets whenever the server answers without sending.
 */
function Turnstile({ siteKey, resetOn }: { siteKey: string; resetOn: ContactState }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  // Out of the layout (no empty grid row) until Cloudflare actually shows a check.
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const mount = () => {
      if (cancelled || !box.current || !window.turnstile || widget.current) return;
      widget.current = window.turnstile.render(box.current, {
        sitekey: siteKey,
        appearance: "interaction-only",
        theme: "light",
        action: "contact",
        "before-interactive-callback": () => setShown(true),
        "after-interactive-callback": () => setShown(false),
      });
    };
    if (window.turnstile) mount();
    else {
      const src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      let script = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = src;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", mount);
    }
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (widget.current && (resetOn.status === "invalid" || resetOn.status === "error")) window.turnstile?.reset(widget.current);
  }, [resetOn]);

  return <div ref={box} className={shown ? "" : "absolute h-0 w-0 overflow-hidden"} />;
}

/** "How did you find us?" after sending: the answer goes to analytics, not into the email. */
function SourcePicker({ t }: { t: Dictionary["contact"] }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <fieldset className="mt-10 border-t border-ink/15 pt-8">
      <legend className="sr-only">{t.fields.source}</legend>
      <p aria-hidden="true" className="text-[1.05rem] font-semibold">
        {t.fields.source}
      </p>
      {picked ? (
        <p role="status" className="mt-3 text-[1.05rem]">
          {t.sourceThanks}
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2.5">
          {t.sources.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setPicked(option);
                track("lead_source", { source: option });
              }}
              className="rounded-full border-[1.5px] border-ink/25 px-4 py-2.5 text-[0.95rem] font-semibold transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-lime"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </fieldset>
  );
}
