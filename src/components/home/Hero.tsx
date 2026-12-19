"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Dot } from "@/components/Dot";
import { site, type Dictionary } from "@/content";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { afterLoader } from "@/lib/loader";

export function Hero({ lang, t }: { lang: string; t: Dictionary["hero"] }) {
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const words = gsap.utils.toArray<HTMLElement>("[data-word]");
      let current = 0;
      const fit = () => box.current && gsap.set(box.current, { width: words[current].offsetWidth });
      fit();
      gsap.set(words.slice(1), { yPercent: 115, autoAlpha: 1 });

      if (reduce) {
        gsap.set("[data-hero-in], [data-hero-line]", { autoAlpha: 1 });
        return;
      }

      // Entrance: headline lines rise, then copy and reel follow.
      // Waits for the first-visit loader, overlapping its exit wipe a little.
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true });
      intro
        .fromTo("[data-hero-line]", { yPercent: 115, autoAlpha: 1 }, { yPercent: 0, duration: 1.4, stagger: 0.09 })
        .fromTo("[data-hero-in]", { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08 }, "-=1.05");

      // The rotating word: slide out, slide in, the lime box resizes to fit.
      const cycle = gsap.timeline({ repeat: -1, paused: true });
      const stopWaiting = afterLoader(() => {
        intro.delay(0.15).play();
        gsap.delayedCall(2.6, () => cycle.play());
      });
      words.forEach((word, i) => {
        const next = words[(i + 1) % words.length];
        cycle
          .to(word, { yPercent: -115, duration: 0.75, ease: "expo.inOut" })
          .fromTo(next, { yPercent: 115 }, { yPercent: 0, duration: 0.75, ease: "expo.inOut", immediateRender: false }, "<")
          // Grow with the incoming word; shrink only once the outgoing one has left the pill.
          .to(
            box.current,
            { width: () => next.offsetWidth, duration: next.offsetWidth >= word.offsetWidth ? 0.75 : 0.5, ease: "expo.out" },
            next.offsetWidth >= word.offsetWidth ? "<" : "<0.4",
          )
          .call(() => {
            current = (i + 1) % words.length;
          })
          .to({}, { duration: 1.9 });
      });

      // The reel opens up to full bleed as it scrolls into place (not on phones: it costs frames there).
      if (window.matchMedia("(max-width: 767px)").matches) {
        window.addEventListener("resize", fit);
        return () => {
          stopWaiting();
          window.removeEventListener("resize", fit);
        };
      }
      const scroll = { trigger: "[data-reel]", start: "top 92%", end: "top 8%", scrub: true };
      gsap.fromTo(
        "[data-reel]",
        { clipPath: "inset(0% 3.5% 0% 3.5% round 2rem)" },
        { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none", scrollTrigger: scroll },
      );
      gsap.fromTo("[data-reel] video", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: scroll });

      window.addEventListener("resize", fit);
      return () => {
        stopWaiting();
        window.removeEventListener("resize", fit);
      };
    },
    { scope: root },
  );

  const userPaused = useRef(false);

  // The reel loads on the visitor's first scroll, tap or key press, so the poster stays the
  // first big paint (LCP) and gets the bandwidth. People who ask for less motion get the poster only.
  useEffect(() => {
    const v = video.current;
    if (!v || prefersReducedMotion()) {
      setPlaying(false);
      return;
    }
    const start = () => {
      v.src = site.showreel.src;
      v.play().catch(() => setPlaying(false));
    };
    const events = ["scroll", "pointerdown", "keydown", "touchstart"] as const;
    const first = () => {
      events.forEach((e) => window.removeEventListener(e, first));
      start();
    };
    events.forEach((e) => window.addEventListener(e, first, { once: true, passive: true }));
    // Off screen the reel pauses, so it never competes with scrolling for frames.
    const io = new IntersectionObserver(([entry]) => {
      if (!v.src) return;
      if (!entry.isIntersecting) v.pause();
      else if (!userPaused.current) v.play().catch(() => {});
    });
    io.observe(v);
    return () => {
      events.forEach((e) => window.removeEventListener(e, first));
      io.disconnect();
    };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    userPaused.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <section ref={root} className="relative pt-32 md:pt-44">
      <div className="wrap">
        <h1 className="display text-[clamp(3rem,9vw,10.5rem)]">
          <span className="sr-only">
            {t.before} {t.words.slice(0, -1).join(", ")} and {t.words.at(-1)}.
          </span>
          <span aria-hidden="true">
            <span className="split-line block">
              <span data-hero-line className="block">
                {t.before.split(" ").slice(0, 3).join(" ")}
              </span>
            </span>
            <span className="split-line block">
              <span data-hero-line className="block">
                {t.before.split(" ").slice(3).join(" ")}{" "}
                {/* Phones: the rotating word gets its own line, so a longer word never reflows the page. */}
                <br className="md:hidden" />
                <span
                  ref={box}
                  className="relative inline-block h-[0.98em] translate-y-[0.06em] overflow-hidden rounded-[0.14em] bg-lime align-bottom"
                >
                  {/* Sizer keeps the box's height before JS measures it. */}
                  <span className="invisible inline-block px-[0.1em] whitespace-nowrap">{t.words[0]}</span>
                  {t.words.map((word, i) => (
                    <span
                      key={word}
                      data-word
                      className={`absolute top-0 left-0 inline-block px-[0.1em] whitespace-nowrap ${i === 0 ? "" : "invisible"}`}
                    >
                      {word}
                    </span>
                  ))}
                </span>
                <Dot />
              </span>
            </span>
          </span>
        </h1>

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12 md:items-end">
          <p data-hero-in className="lead max-w-xl text-grey md:col-span-6">
            {t.sub}
          </p>
          <div data-hero-in className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <Button href={`/${lang}/work`} variant="ink">
              {t.primary}
            </Button>
            <Button href={`/${lang}/contact`} variant="line">
              {t.secondary}
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-16 md:mt-24">
        <div data-reel className="relative aspect-[4/5] overflow-hidden bg-ink md:aspect-video md:max-h-[100svh] md:w-full">
          {/* The poster as a real image: it paints first, long before the reel's first frame. */}
          <picture>
            <source media="(max-width: 767px)" srcSet={site.showreel.posterMobile} type="image/webp" />
            <source srcSet={site.showreel.posterWebp} type="image/webp" />
            <img
              src={site.showreel.poster}
              alt=""
              width={1600}
              height={900}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
          <video
            ref={video}
            muted
            loop
            playsInline
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            aria-label={t.reel}
            className="relative h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={toggle}
            className="absolute bottom-5 left-5 inline-flex items-center gap-2.5 rounded-full bg-paper/90 px-4 py-2.5 text-sm font-semibold backdrop-blur md:bottom-8 md:left-8"
          >
            <span className={`size-2 rounded-full bg-lime-deep ${playing ? "animate-pulse" : ""}`} aria-hidden="true" />
            {playing ? "pause showreel" : "play showreel"}
          </button>
        </div>
      </div>
    </section>
  );
}
