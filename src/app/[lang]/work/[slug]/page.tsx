import type { Metadata } from "next";
import { jsonLd, pageMeta, SITE_URL } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Dot } from "@/components/Dot";
import { FadeIn } from "@/components/FadeIn";
import { Media } from "@/components/Media";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { getDictionary, isLocale, locales } from "@/content";

export function generateStaticParams() {
  return locales.flatMap((lang) => getDictionary(lang).cases.map((c) => ({ slug: c.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const c = getDictionary(lang).cases.find((x) => x.slug === slug);
  return c
    ? pageMeta({ path: `/${lang}/work/${c.slug}`, title: `${c.title} (${c.sector})`, description: c.summary, image: `/og/work-${c.slug}.png` })
    : {};
}

export default async function CasePage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const index = t.cases.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const c = t.cases[index];
  const next = t.cases[(index + 1) % t.cases.length];
  const l = t.casePage;
  const cover = c.cover.type === "video" ? c.cover.poster : c.cover.src;

  return (
    <PageShell lang={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CreativeWork",
              name: c.title,
              headline: c.title,
              abstract: c.summary,
              description: `${c.challenge} ${c.approach} ${c.result}`,
              genre: c.sector,
              keywords: c.services.join(", "),
              dateCreated: c.year.slice(0, 4),
              image: `${SITE_URL}${cover}`,
              url: `${SITE_URL}/${lang}/work/${c.slug}`,
              creator: { "@id": `${SITE_URL}/#org` },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/${lang}` },
                { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/${lang}/work` },
                { "@type": "ListItem", position: 3, name: c.title, item: `${SITE_URL}/${lang}/work/${c.slug}` },
              ],
            },
          ],
        })}
      />
      <section className="pt-32 md:pt-44">
        <div className="wrap">
          <Link href={`/${lang}/work`} className="link-pad -my-3 inline-block py-3 text-base font-semibold"><span className="link-line">← {l.back}</span></Link>
          <Reveal as="h1" immediate className="mt-10 max-w-[14ch] text-[clamp(2.8rem,7.4vw,8.25rem)] leading-[0.98] font-extrabold tracking-[-0.055em] md:mt-14">
            <Highlight text={c.title} word={c.highlight} />
            <Dot />
          </Reveal>
          <FadeIn as="dl" className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-line pt-6 md:mt-16 md:grid-cols-4">
            <Fact term={l.client} value={c.client} />
            <Fact term={l.sector} value={c.sector} />
            <Fact term={l.services} value={c.services.join(", ")} />
            <Fact term={l.year} value={c.year} />
          </FadeIn>
        </div>

        <div className="wrap mt-10 md:mt-14">
          <ViewTransition name={`case-${c.slug}`} share="morph" default="none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-ink-soft sm:aspect-[16/10] lg:aspect-[21/9]">
              <Image src={cover} alt={c.cover.alt} fill priority sizes="100vw" className="object-cover object-[50%_42%]" />
            </div>
          </ViewTransition>
        </div>
      </section>

      <section className="py-24 md:py-36">
        <div className="wrap grid gap-14 md:grid-cols-12 md:gap-8">
          <FadeIn className="md:col-span-5">
            <h2 className="h3">
              {l.challenge}
              <Dot />
            </h2>
            <p className="lead mt-5 text-grey">{c.challenge}</p>
          </FadeIn>
          <FadeIn delay={0.1} className="md:col-span-6 md:col-start-7">
            <h2 className="h3">
              {l.approach}
              <Dot />
            </h2>
            <p className="lead mt-5 text-grey">{c.approach}</p>
          </FadeIn>
        </div>
      </section>

      <section className="pb-24 md:pb-36">
        <div className="wrap">
          <Reveal className="h2 max-w-[16ch]">
            {c.createdTitle}
          </Reveal>
          <div className="mt-14 columns-1 gap-5 sm:columns-2 md:mt-20 md:gap-6 lg:columns-3">
            {c.gallery.map((m, i) => (
              <FadeIn key={`${m.src}-${i}`} className="mb-5 break-inside-avoid md:mb-6">
                <div className="overflow-hidden rounded-[1.25rem] bg-mist" style={{ aspectRatio: `${m.width} / ${m.height}` }}>
                  <Media item={m} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {c.behindTheScenes && (
        <section className="px-2 pb-24 md:px-4 md:pb-36">
          <div className="grid gap-10 rounded-[2rem] bg-mist p-6 md:grid-cols-12 md:rounded-[2.5rem] md:p-12 lg:p-16">
            <FadeIn className="md:col-span-4 md:self-center">
              <h2 className="h2 text-[clamp(2.2rem,4vw,4rem)]">
                {c.behindTheScenes.title}
                <Dot />
              </h2>
              <p className="lead mt-6 text-grey">{c.behindTheScenes.text}</p>
            </FadeIn>
            <div className="grid grid-cols-2 gap-4 md:col-span-8 md:gap-6">
              {c.behindTheScenes.media.map((m) => (
                <FadeIn key={m.src} className="overflow-hidden rounded-[1.25rem]" >
                  <div className="aspect-[4/5]">
                    <Media item={m} sizes="(min-width: 768px) 30vw, 50vw" />
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-2 md:px-4">
        <div className="on-lime rounded-[2rem] bg-lime px-6 py-20 md:rounded-[2.5rem] md:px-12 md:py-28 lg:px-16">
          <h2 className="h3">
            {l.result}
            <Dot />
          </h2>
          <FadeIn as="p" className="mt-8 max-w-[22ch] text-[clamp(2rem,4.6vw,4.6rem)] leading-[1] font-bold tracking-[-0.045em]">
            {c.result}
          </FadeIn>
        </div>
      </section>

      <section className="py-24 md:py-36">
        <div className="wrap">
          <Link
            href={`/${lang}/work/${next.slug}`}
            className="group grid items-end gap-8 border-t-2 border-ink pt-8 md:grid-cols-12"
          >
            <div className="md:col-span-8">
              <span className="meta text-base">
                {l.next}: {next.sector}
              </span>
              <span className="h2 mt-4 block">
                <span className="bg-[linear-gradient(var(--color-lime),var(--color-lime))] bg-[length:0%_0.4em] bg-[position:0_90%] bg-no-repeat box-decoration-clone transition-[background-size] duration-700 ease-(--ease-out-expo) group-hover:bg-[length:100%_0.4em] group-focus-visible:bg-[length:100%_0.4em]">
                  {next.title}
                </span>
                <Dot />
              </span>
            </div>
            <div className="relative aspect-[3/2] overflow-hidden rounded-[1.25rem] md:col-span-4">
              <Image
                src={next.cover.type === "video" ? next.cover.poster : next.cover.src}
                alt=""
                fill
                sizes="(min-width: 768px) 30vw, 100vw"
                className="object-cover transition-[scale] duration-[1400ms] ease-(--ease-out-expo) group-hover:scale-[1.02]"
              />
            </div>
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div>
      <dt className="meta">{term}</dt>
      <dd className="mt-1 text-[1.05rem] font-semibold tracking-[-0.015em]">{value}</dd>
    </div>
  );
}

/** Sets one word of a headline in the lime highlighter from the logo. */
function Highlight({ text, word }: { text: string; word?: string }) {
  const at = word ? text.indexOf(word) : -1;
  if (!word || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="rounded-[0.14em] bg-lime px-[0.08em] box-decoration-clone">{word}</span>
      {text.slice(at + word.length)}
    </>
  );
}
