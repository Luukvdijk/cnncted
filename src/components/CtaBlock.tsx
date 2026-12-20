import { site, type Dictionary } from "@/content";
import { Button } from "./Button";
import { Dot } from "./Dot";
import { FadeIn } from "./FadeIn";
import { Reveal } from "./Reveal";

export function CtaBlock({ lang, t }: { lang: string; t: Dictionary["cta"] }) {
  return (
    <section className="py-28 md:py-44">
      <div className="wrap">
        {/* Heading left, the actions beside it on desktop so the right half isn't empty. */}
        <div className="grid gap-12 md:grid-cols-12 md:items-end md:gap-8">
          <Reveal className="display max-w-[11ch] md:col-span-7">
            {t.title}
            <Dot />
          </Reveal>
          <FadeIn className="flex flex-col gap-8 md:col-span-5 md:items-end md:pb-[0.6vw] md:text-right">
            <p className="lead max-w-md text-balance text-grey">{t.sub}</p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Button href={`/${lang}/contact`} variant="ink">
                {t.primary}
              </Button>
              <Button href={`/${lang}/contact#book`} variant="line">
                {t.secondary}
              </Button>
            </div>
            <a
              href={`mailto:${site.email}`}
              className="link-line text-[clamp(1.4rem,2.6vw,2.4rem)] font-bold tracking-[-0.04em]"
            >
              {site.email}
            </a>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
