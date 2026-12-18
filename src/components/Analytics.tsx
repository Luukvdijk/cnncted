"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const KEY = "cnncted-consent";

// The stored choice ("granted" | "denied" | null), shared with every component that asks.
const listeners = new Set<() => void>();
const read = () => (typeof window === "undefined" ? null : window.localStorage.getItem(KEY));
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
function choose(value: "granted" | "denied") {
  window.localStorage.setItem(KEY, value);
  listeners.forEach((fn) => fn());
}

/**
 * GA4 only when NEXT_PUBLIC_GA_ID is set, and only after the visitor accepts.
 * Without an id there is no banner and nothing loads.
 */
export function Analytics({ t }: { t: { text: string; accept: string; decline: string } }) {
  const consent = useSyncExternalStore(subscribe, read, () => "pending");
  if (!GA_ID) return null;

  if (consent === "granted") {
    return (
      <>
        <Script id="ga-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
        </Script>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      </>
    );
  }
  if (consent !== null) return null;

  return (
    <div
      role="region"
      aria-label="Cookies"
      className="on-dark fade-now fixed right-4 bottom-4 left-4 z-[70] flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-ink p-4 pl-6 text-paper shadow-[0_16px_48px_rgb(14_14_16/0.25)] sm:left-auto sm:max-w-md"
    >
      <p className="min-w-[12rem] flex-1 text-[0.95rem] leading-snug text-paper/85">{t.text}</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => choose("denied")} className="btn btn-line text-[0.95rem] text-paper">
          <span className="btn-dot" aria-hidden="true" />
          <span>{t.decline}</span>
        </button>
        <button type="button" onClick={() => choose("granted")} className="btn btn-lime text-[0.95rem]">
          <span className="btn-dot" aria-hidden="true" />
          <span>{t.accept}</span>
        </button>
      </div>
    </div>
  );
}
