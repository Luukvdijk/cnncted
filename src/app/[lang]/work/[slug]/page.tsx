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
      {/* Order follows what a prospect wants to know: who, what was asked, what came out, what we did, then the work. */}
      <section className="pt-32 md:pt-44">
        <div className="wrap">
          <Link href={`/${lang}/work`} className="link-pad -my-3 inline-block py-3 text-base font-semibold"><span className="link-line">← {l.back}</span></Link>
          <p className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1 md:mt-14">
            <span className="text-[1.05rem] font-bold tracking-[-0.02em]">{c.brand}</span>
            <span className="meta">
              {c.sector}, {c.year}
            </span>
          </p>
          <Reveal as="h1" immediate className="mt-4 max-w-[15ch] text-[clamp(2.6rem,6.4vw,7rem)] leading-[0.98] font-extrabold tracking-[-0.055em]">
            <Highlight text={c.title} word={c.highlight} />
            <Dot />
          </Reveal>
        </div>

        <div className="wrap mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-8">
          <FadeIn immediate delay={0.2} className="md:col-span-7 md:pr-8">
            <p className="lead text-[clamp(1.2rem,1.6vw,1.5rem)] leading-[1.4] font-medium tracking-[-0.01em]">{c.summary}</p>
            <h2 className="h3 mt-10 md:mt-14">
              {l.challenge}
              <Dot />
            </h2>
            <p className="lead mt-4 text-grey">{c.challenge}</p>
            <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-line pt-6">
              <Fact term={l.client} value={c.client} />
              <Fact term={l.services} value={c.services.join(", ")} />
            </dl>
          </FadeIn>
          <div className="md:col-span-5">
            <ViewTransition name={`case-${c.slug}`} share="morph" default="none">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-ink-soft md:aspect-[4/5]">
                <Image src={cover} alt={c.cover.alt} fill priority sizes="(min-width: 768px) 40vw, 100vw" className="object-cover object-[50%_42%]" />
              </div>
            </ViewTransition>
          </div>
        </div>
      </section>

      <section className="px-2 pt-24 md:px-4 md:pt-36">
        <div className="on-lime rounded-[2rem] bg-lime px-6 py-16 md:rounded-[2.5rem] md:px-12 md:py-24 lg:px-16">
          <div className="grid gap-8 md:grid-cols-12 md:gap-8">
            <h2 className="h3 md:col-span-4">
              {l.results}
              <Dot />
            </h2>
            <div className="md:col-span-8">
              <FadeIn as="p" className="max-w-[20ch] text-[clamp(2rem,4.2vw,4.2rem)] leading-[1] font-bold tracking-[-0.045em]">
                {c.outcome}
              </FadeIn>
            </div>
          </div>
          <FadeIn as="dl" className="mt-14 grid gap-px overflow-hidden rounded-[1.25rem] bg-ink/15 sm:grid-cols-3 md:mt-20">
            {c.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end gap-3 bg-lime p-6 sm:pr-8 md:p-8 md:pr-10">
                <dt className="max-w-[24ch] text-[1rem] leading-snug font-medium text-ink/75">{s.label}</dt>
                <dd className="text-[clamp(2.4rem,4.6vw,4.4rem)] leading-none font-extrabold tracking-[-0.05em]">{s.value}</dd>
              </div>
            ))}
          </FadeIn>
        </div>
      </section>

      <section className="py-24 md:py-36">
        <div className="wrap grid gap-14 md:grid-cols-12 md:gap-8">
          <FadeIn className="md:col-span-6">
            <h2 className="h3">
              {l.approach}
              <Dot />
            </h2>
            <p className="lead mt-5 text-grey">{c.approach}</p>
          </FadeIn>
          <FadeIn delay={0.1} className="md:col-span-5 md:col-start-8">
            <h2 className="h3">
              {l.handled}
              <Dot />
            </h2>
            <ul className="mt-5 border-t border-line">
              {c.deliverables.map((d) => (
                <li key={d} className="flex items-center gap-4 border-b border-line py-4 text-[1.15rem] font-semibold tracking-[-0.02em]">
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-lime-deep" />
                  {d}
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>
      </section>

      <section className="pb-24 md:pb-36">
        <div className="wrap">
          <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-8">
            <h2 className="h2 md:col-span-7">
              {l.content}
              <Dot />
            </h2>
            <p className="meta text-base md:col-span-5">{c.createdTitle}</p>
          </div>
          <div className={`mt-10 grid grid-cols-2 gap-3 md:mt-14 md:gap-4 ${c.gallery.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
            {c.gallery.map((m, i) => (
              <FadeIn key={`${m.src}-${i}`} className={`relative overflow-hidden rounded-[1rem] bg-mist ${galleryTile(i, c.gallery.length)}`}>
                <Media item={m} sizes="(min-width: 768px) 25vw, 50vw" />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {c.behindTheScenes && (
        <section className="pb-24 md:pb-36">
          <div className="wrap grid gap-8 border-t border-line pt-10 md:grid-cols-12 md:gap-8">
            <FadeIn className="md:col-span-5">
              <h2 className="h3">
                {c.behindTheScenes.title}
                <Dot />
              </h2>
              <p className="lead mt-5 text-grey">{c.behindTheScenes.text}</p>
            </FadeIn>
            <div className="grid grid-cols-2 gap-3 md:col-span-6 md:col-start-7 md:gap-4">
              {c.behindTheScenes.media.map((m) => (
                <FadeIn key={m.src} className="relative aspect-[4/5] overflow-hidden rounded-[1rem]">
                  <Media item={m} sizes="(min-width: 768px) 25vw, 50vw" />
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-24 md:pb-36">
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

/** Even rows at every width: with an odd count the first tile goes wide on phones, and with 5 or 9 it takes a 2x2 block on desktop. */
function galleryTile(i: number, n: number) {
  if (i !== 0) return "aspect-[4/5]";
  const phone = n % 2 === 1 ? "col-span-2 aspect-[4/3]" : "aspect-[4/5]";
  const desk = n % 4 === 1 ? "md:col-span-2 md:row-span-2 md:aspect-auto" : "md:col-span-1 md:aspect-[4/5]";
  return `${phone} ${desk}`;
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
