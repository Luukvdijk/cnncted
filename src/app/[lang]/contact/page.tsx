import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Booking } from "@/components/Booking";
import { Button } from "@/components/Button";
import { ContactForm } from "@/components/ContactForm";
import { Dot } from "@/components/Dot";
import { FadeIn } from "@/components/FadeIn";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { getDictionary, isLocale, site } from "@/content";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta({ path: `/${lang}/contact`, title: t.nav.contact, description: t.pageMeta.contact, image: "/og/contact.png" });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = t.contact;

  return (
    <PageShell lang={lang}>
      <section className="pt-36 pb-28 md:pt-52 md:pb-40">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
            <Reveal as="h1" immediate className="display max-w-[11ch] lg:col-span-8">
              {c.title}
              <Dot />
            </Reveal>
            <FadeIn immediate delay={0.3} className="grid justify-items-start gap-6 lg:col-span-4 lg:pb-4">
              <p className="lead max-w-xl text-grey">{c.sub}</p>
              <Button href="#book" variant="lime">
                {c.details.callLabel}
              </Button>
            </FadeIn>
          </div>

          <div className="mt-16 grid gap-16 md:mt-24 lg:grid-cols-12 lg:gap-8">
            <FadeIn immediate delay={0.4} className="lg:col-span-7">
              <ContactForm t={c} />
            </FadeIn>

            <FadeIn as="aside" immediate delay={0.5} className="lg:col-span-4 lg:col-start-9">
              <dl className="grid gap-0 lg:sticky lg:top-32">
                <Detail term={c.details.email}>
                  <a href={`mailto:${site.email}`} className="link-line">
                    {site.email}
                  </a>
                </Detail>
                <Detail term={c.details.location}>{t.footer.location}</Detail>
                <Detail term={c.details.reply}>{c.details.replyValue}</Detail>
                <Detail term={t.footer.social}>
                  <span className="flex gap-5">
                    <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="link-line">
                      Instagram
                    </a>
                    <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link-line">
                      LinkedIn
                    </a>
                  </span>
                </Detail>
              </dl>
            </FadeIn>
          </div>

          <div id="book" className="mt-28 scroll-mt-28 md:mt-40">
            <Reveal as="h2" className="h2">
              {c.book.title}
              <Dot />
            </Reveal>
            <FadeIn className="mt-10 md:mt-14">
              <Booking t={c.book} />
            </FadeIn>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

function Detail({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line py-6 last:border-b">
      <dt className="meta">{term}</dt>
      <dd className="mt-1.5 text-[1.2rem] font-semibold tracking-[-0.02em]">{children}</dd>
    </div>
  );
}
