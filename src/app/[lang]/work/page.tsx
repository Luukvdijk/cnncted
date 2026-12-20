import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/CaseCard";
import { CtaBlock } from "@/components/CtaBlock";
import { Dot } from "@/components/Dot";
import { FadeIn } from "@/components/FadeIn";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { getDictionary, isLocale } from "@/content";

export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta({ path: `/${lang}/work`, title: t.nav.work, description: t.pageMeta.work, image: "/og/work.png" });
}

// Alternating wide and narrow tiles, the narrow ones dropped a little lower. Sized so no tile
// fills a whole laptop screen and the columns end close together (little empty white).
const layout = [
  { col: "md:col-span-7", media: "aspect-[4/5] md:aspect-[4/3]", offset: "" },
  { col: "md:col-span-5", media: "aspect-[4/5] md:aspect-square", offset: "md:mt-20" },
  { col: "md:col-span-5", media: "aspect-[4/5] md:aspect-square", offset: "" },
  { col: "md:col-span-7", media: "aspect-[4/5] md:aspect-[4/3]", offset: "md:mt-20" },
];

export default async function WorkPage({ params }: PageProps<"/[lang]/work">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <PageShell lang={lang}>
      <section className="pt-36 pb-16 md:pt-52 md:pb-24">
        <div className="wrap grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal as="h1" immediate className="display md:col-span-7">
            {t.workPage.title}
            <Dot />
          </Reveal>
          <FadeIn immediate delay={0.3} className="lead text-grey md:col-span-5">{t.workPage.sub}</FadeIn>
        </div>
      </section>

      <section className="pb-12">
        <div className="wrap grid gap-x-8 gap-y-20 md:grid-cols-12 md:gap-y-16">
          {t.cases.map((c, i) => {
            const l = layout[i % layout.length];
            return (
              <FadeIn key={c.slug} immediate={i === 0} delay={i === 0 ? 0.4 : 0} className={`${l.col} ${l.offset}`}>
                <CaseCard
                  c={c}
                  lang={lang}
                  viewLabel={t.work.view}
                  madeLabel={t.work.made}
                  sizes="(min-width: 768px) 55vw, 100vw"
                  mediaClassName={l.media}
                  heading="h2"
                  priority={i === 0}
                />
              </FadeIn>
            );
          })}
        </div>
      </section>

      <CtaBlock lang={lang} t={t.cta} />
    </PageShell>
  );
}
