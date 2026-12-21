"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import type { Case } from "@/content";
import { prefersReducedMotion } from "@/lib/gsap";
import { Dot } from "./Dot";

/** A project tile. Its cover morphs into the case page hero on click. */
export function CaseCard({
  c,
  lang,
  viewLabel,
  sizes,
  mediaClassName = "aspect-[4/5]",
  titleClassName = "",
  className = "",
  heading: Heading = "h3",
  priority = false,
  madeLabel,
}: {
  c: Case;
  lang: string;
  viewLabel: string;
  sizes: string;
  mediaClassName?: string;
  titleClassName?: string;
  className?: string;
  heading?: "h2" | "h3";
  priority?: boolean;
  /** When set, the card also lists the deliverables as chips (work overview). */
  madeLabel?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const cover = c.cover.type === "video" ? c.cover.poster : c.cover.src;

  return (
    <Link
      href={`/${lang}/work/${c.slug}`}
      className={`group block ${className}`}
      onMouseEnter={() => !prefersReducedMotion() && video.current?.play().catch(() => {})}
      onMouseLeave={() => video.current?.pause()}
    >
      <ViewTransition name={`case-${c.slug}`} share="morph" default="none">
        <div className={`relative overflow-hidden rounded-[1.25rem] bg-ink-soft ${mediaClassName}`}>
          <Image
            src={cover}
            alt={c.cover.alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover transition-[scale] duration-[1400ms] ease-(--ease-out-expo) group-hover:scale-[1.02]"
          />
          {c.hoverVideo && (
            <video
              ref={video}
              src={c.hoverVideo}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:hidden"
            />
          )}
          {/* Hover/focus label inside the card (no cursor follower). */}
          <span
            aria-hidden="true"
            className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2.5 text-[0.95rem] font-bold tracking-[-0.02em] text-ink opacity-0 transition-[opacity,scale,translate] duration-500 ease-(--ease-out-expo) scale-[0.97] translate-y-2 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100"
          >
            {viewLabel}
            <span aria-hidden="true">→</span>
          </span>
          <span className="absolute top-4 left-4 flex gap-1.5 text-[0.8rem] font-semibold whitespace-nowrap text-ink">
            <span className="rounded-full bg-paper px-3.5 py-1.5">{c.sector}</span>
            <span className="rounded-full bg-paper/80 px-3.5 py-1.5 backdrop-blur">{c.year}</span>
          </span>
        </div>
      </ViewTransition>
      <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.95rem]">
        <span className="font-bold tracking-[-0.02em]">{c.brand}</span>
        {madeLabel && <span className="meta">{c.services.join(" / ")}</span>}
      </p>
      <Heading className={`h3 mt-2 ${titleClassName}`}>
        {c.title}
        <Dot />
      </Heading>
      {madeLabel ? (
        <p className="mt-3 flex max-w-md items-baseline gap-2.5 text-[1.05rem] leading-snug font-semibold tracking-[-0.015em]">
          <span aria-hidden="true" className="size-2 shrink-0 translate-y-[-0.1em] rounded-full bg-lime-deep" />
          {c.outcome}
        </p>
      ) : (
        <p className="meta mt-2 max-w-md">{c.summary}</p>
      )}
      {madeLabel && (
        <ul aria-label={madeLabel} className="mt-5 flex flex-wrap gap-2">
          {c.deliverables.map((d) => (
            <li key={d} className="rounded-full border border-line px-4 py-2 text-[0.9rem] font-medium">
              {d}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}
