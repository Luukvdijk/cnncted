"use client";

import { useEffect, useState } from "react";
import { site, type Dictionary } from "@/content";
import { track } from "@/lib/track";

/**
 * Calendly inside the site. It loads on click: until then no request goes to Calendly,
 * so no third-party cookies and nothing heavy on the contact page's first load.
 */
export function Booking({ t }: { t: Dictionary["contact"]["book"] }) {
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://calendly.com" || typeof e.data?.event !== "string") return;
      if (e.data.event === "calendly.page_height") setHeight(parseInt(e.data.payload?.height, 10) || null);
      if (e.data.event === "calendly.event_scheduled") track("book_call", { method: "calendly" });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [open]);

  if (!open) {
    return (
      <div className="on-dark flex flex-col items-start gap-8 rounded-[1.5rem] bg-ink p-8 text-paper md:flex-row md:items-end md:justify-between md:p-12">
        <p className="lead max-w-md text-paper/75">{t.text}</p>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            track("calendly_open");
          }}
          className="btn btn-lime shrink-0"
        >
          <span className="btn-dot" aria-hidden="true" />
          <span>{t.load}</span>
        </button>
      </div>
    );
  }

  const src = new URL(site.calendly);
  src.search = new URLSearchParams({
    embed_type: "Inline",
    embed_domain: window.location.host,
    hide_gdpr_banner: "1",
    background_color: "ffffff",
    text_color: "0e0e10",
    primary_color: "0e0e10",
  }).toString();

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-line bg-paper">
      <iframe
        src={src.toString()}
        title={t.frameTitle}
        className="block w-full transition-[height] duration-500"
        style={{ height: height ? `${height}px` : undefined }}
        // Calendly's own layout needs room before it reports its height.
        height={height ?? 1100}
      />
      <p className="border-t border-line px-6 py-4 text-[0.95rem] text-grey">
        {t.fallback}{" "}
        <a href={site.calendly} target="_blank" rel="noopener noreferrer" className="link-line text-ink">
          {t.fallbackLink}
        </a>
      </p>
    </div>
  );
}
