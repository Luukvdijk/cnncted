"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import type { Case } from "@/content";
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
}) {
  const video = useRef<HTMLVideoElement>(null);
  const cover = c.cover.type === "video" ? c.cover.poster : c.cover.src;

  return (
    <Link
      href={`/${lang}/work/${c.slug}`}
      className={`group block ${className}`}
      onMouseEnter={() => video.current?.play().catch(() => {})}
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
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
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
          <span className="absolute top-4 left-4 flex gap-1.5 text-[0.8rem] font-semibold text-ink">
            <span className="rounded-full bg-paper px-3.5 py-1.5">{c.sector}</span>
            <span className="rounded-full bg-paper/80 px-3.5 py-1.5 backdrop-blur">{c.year}</span>
          </span>
        </div>
      </ViewTransition>
      <Heading className={`h3 mt-5 ${titleClassName}`}>
        {c.title}
        <Dot />
      </Heading>
      <p className="meta mt-2 max-w-md">{c.summary}</p>
    </Link>
  );
}
