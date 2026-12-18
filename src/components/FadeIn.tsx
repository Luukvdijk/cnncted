"use client";

import { useRef, type ElementType } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/**
 * Rises and fades in once when scrolled into view. `immediate` (above the fold) runs the
 * same rise in plain CSS, so it paints with the first HTML instead of waiting for JS.
 */
export function FadeIn({
  as: Tag = "div",
  className = "",
  delay = 0,
  immediate = false,
  children,
}: {
  as?: ElementType;
  className?: string;
  delay?: number;
  immediate?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el || immediate) return;
    if (prefersReducedMotion()) {
      gsap.set(el, { autoAlpha: 1 });
      return;
    }
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 56 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1.3,
        ease: "expo.out",
        delay,
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      },
    );
  });

  if (immediate) {
    return (
      <Tag className={`fade-now ${className}`} style={{ animationDelay: `${delay}s` }}>
        {children}
      </Tag>
    );
  }

  return (
    <Tag ref={ref} data-fade className={className}>
      {children}
    </Tag>
  );
}
