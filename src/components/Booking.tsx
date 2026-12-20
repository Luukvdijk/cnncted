"use client";

import { useEffect, useRef, useState } from "react";
import { site, type Dictionary } from "@/content";
import { track } from "@/lib/track";

const NS = "intro-call";

type CalApi = ((...args: unknown[]) => void) & { ns: Record<string, (...args: unknown[]) => void>; loaded?: boolean; q?: unknown[] };
declare global {
  interface Window {
    Cal?: CalApi;
  }
}

/** Cal.com's own loader snippet: queues calls until embed.js has arrived. */
function loadCal() {
  if (window.Cal) return window.Cal;
  const push = (api: { q: unknown[] }, args: unknown) => api.q.push(args);
  const cal = function (...args: unknown[]) {
    const c = window.Cal as CalApi & { q: unknown[] };
    if (!c.loaded) {
      c.ns = {};
      c.q = c.q || [];
      const s = document.createElement("script");
      s.src = "https://app.cal.com/embed/embed.js";
      document.head.appendChild(s);
      c.loaded = true;
    }
    if (args[0] === "init") {
      const api = function (...a: unknown[]) {
        push(api as unknown as { q: unknown[] }, a);
      } as unknown as ((...a: unknown[]) => void) & { q: unknown[] };
      api.q = [];
      const namespace = args[1];
      if (typeof namespace === "string") {
        c.ns[namespace] = c.ns[namespace] || api;
        push(c.ns[namespace] as unknown as { q: unknown[] }, args);
        push(c, ["initNamespace", namespace]);
      } else push(c, args);
      return;
    }
    push(c, args);
  } as CalApi;
  window.Cal = cal;
  return cal;
}

/**
 * Cal.com inside the site. It loads on click: until then no request goes to Cal.com,
 * so no third-party cookies and nothing heavy on the contact page's first load.
 */
export function Booking({ t }: { t: Dictionary["contact"]["book"] }) {
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const viaLink = useRef(false);

  // A "book a call" link anywhere (#book) counts as the click: open straight away.
  useEffect(() => {
    const fromLink = () => {
      if (opened.current) return;
      opened.current = true;
      viaLink.current = true;
      setOpen(true);
      track("booking_open", { via: "link" });
    };
    const check = () => window.location.hash === "#book" && fromLink();
    check();
    // The URL can update just after this page mounts on a client-side navigation.
    const raf = requestAnimationFrame(check);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a && a.getAttribute("href")?.endsWith("#book")) fromLink();
    };
    window.addEventListener("hashchange", check);
    document.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", check);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    if (!open || !holder.current) return;
    const Cal = loadCal();
    Cal("init", NS, { origin: "https://app.cal.com" });
    const ns = Cal.ns[NS];
    ns("inline", {
      elementOrSelector: holder.current,
      calLink: new URL(site.booking).pathname.slice(1),
      config: { layout: "month_view", theme: "light" },
    });
    ns("ui", {
      theme: "light",
      layout: "month_view",
      hideEventTypeDetails: false,
      cssVarsPerTheme: { light: { "cal-brand": "#0e0e10" } },
    });
    // Arrived through a link: keep the heading and calendar in view while it loads and once it has its size.
    const toBook = () => {
      if (viaLink.current) document.getElementById("book")?.scrollIntoView({ block: "start" });
    };
    const raf = requestAnimationFrame(toBook);
    ns("on", {
      action: "linkReady",
      callback: () => {
        toBook();
        viaLink.current = false;
      },
    });
    ns("on", { action: "bookingSuccessful", callback: () => track("book_call", { method: "cal.com" }) });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  if (!open) {
    return (
      <div className="on-dark flex flex-col items-start gap-8 rounded-[1.5rem] bg-ink p-8 text-paper md:flex-row md:items-end md:justify-between md:p-12">
        <p className="lead max-w-md text-paper/75">{t.text}</p>
        <button
          type="button"
          onClick={() => {
            opened.current = true;
            setOpen(true);
            track("booking_open");
          }}
          className="btn btn-lime shrink-0"
        >
          <span className="btn-dot" aria-hidden="true" />
          <span>{t.load}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-line bg-paper">
      <div ref={holder} aria-label={t.frameTitle} className="min-h-[30rem] w-full overflow-auto" />
      <p className="border-t border-line px-6 py-4 text-[0.95rem] text-grey">
        {t.fallback}{" "}
        <a href={site.booking} target="_blank" rel="noopener noreferrer" className="link-line text-ink">
          {t.fallbackLink}
        </a>
      </p>
    </div>
  );
}
