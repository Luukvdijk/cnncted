import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CtaBlock } from "@/components/CtaBlock";
import { Dot } from "@/components/Dot";
import { FadeIn } from "@/components/FadeIn";
import { Process } from "@/components/home/Process";
import { PageShell } from "@/components/PageShell";
import { Quote } from "@/components/Quote";
import { Reveal } from "@/components/Reveal";
import { getDictionary, isLocale } from "@/content";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta({ path: `/${lang}/services`, title: t.nav.services, description: t.pageMeta.services, image: "/og/services.png" });
}

// One photo per discipline, in the same order as the services list.
const photos = [
  { src: "/media/team-floris.jpg", alt: "Floris filming pitch-side with a gimbal", position: "50% 30%" },
  { src: "/media/hospitality-dessert.jpg", alt: "Plated dessert shot for a fine-dining kitchen", position: "50% 55%" },
  { src: "/media/events-night.jpg", alt: "Guests laughing at a nightlife event", position: "50% 35%" },
  { src: "/media/sport-keeper-dive.jpg", alt: "Goalkeeper mid-air in a diving save", position: "50% 40%" },
];

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const p = t.servicesPage;

  return (
    <PageShell lang={lang}>
      <section className="pt-36 pb-16 md:pt-52 md:pb-24">
        <div className="wrap grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal as="h1" immediate className="display md:col-span-8">
            {p.title}
            <Dot />
          </Reveal>
          <FadeIn immediate delay={0.3} className="lead text-grey md:col-span-4">
            {p.sub}
          </FadeIn>
        </div>
      </section>

      {/* Each discipline: text beside its photo, sides alternating. */}
      <section className="pb-24 md:pb-36">
        <ol className="wrap grid gap-20 md:gap-28">
          {t.services.list.map((s, i) => {
            const photo = photos[i % photos.length];
            const flip = i % 2 === 1;
            return (
              <li key={s.name} className="grid gap-8 md:grid-cols-12 md:items-center md:gap-6">
                <FadeIn className={`relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-mist md:col-span-6 ${flip ? "md:order-2 md:col-start-7" : ""}`}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    priority={i === 0}
                    className="object-cover"
                    style={{ objectPosition: photo.position }}
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-paper px-3.5 py-1.5 text-[0.8rem] font-semibold">0{i + 1}</span>
                </FadeIn>
                <FadeIn delay={0.1} className={`md:col-span-5 ${flip ? "md:order-1 md:col-start-1" : "md:col-start-8"}`}>
                  <h2 className="text-[clamp(2.1rem,4.4vw,4rem)] leading-[0.95] font-extrabold tracking-[-0.05em]">
                    {s.name}
                    <Dot />
                  </h2>
                  <p className="lead mt-5 max-w-xl text-grey">{s.text}</p>
                  <h3 className="mt-8 text-sm font-semibold">{p.included}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {s.items.map((item) => (
                      <li key={item} className="rounded-full border border-line px-4 py-2 text-[0.9rem] font-medium">
                        {item}
                      </li>
                    ))}
                  </ul>
                </FadeIn>
              </li>
            );
          })}
        </ol>
      </section>

      <Process t={t.process} />

      {/* The three ways to start, as rows rather than equal cards. */}
      <section className="py-24 md:py-36">
        <div className="wrap">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <Reveal className="h2 md:col-span-7">
              {p.packagesTitle}
              <Dot />
            </Reveal>
            <p className="lead text-grey md:col-span-5">{p.packagesSub}</p>
          </div>
          <ul className="mt-14 md:mt-20">
            {p.packages.map((pkg, i) => (
              <FadeIn as="li" key={pkg.name} delay={i * 0.08} className="grid gap-6 border-t border-line py-10 md:grid-cols-12 md:gap-6 md:py-12">
                <h3 className="text-[clamp(1.9rem,3.4vw,3rem)] leading-[0.95] font-extrabold tracking-[-0.05em] md:col-span-4">
                  {pkg.name}
                  <Dot />
                </h3>
                <p className="lead text-grey md:col-span-4">{pkg.text}</p>
                <div className="flex flex-col items-start gap-4 md:col-span-4 md:items-end">
                  <ul className="flex flex-col gap-2 md:items-end">
                    {pkg.items.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-[1.05rem] font-medium">
                        <span aria-hidden="true" className="size-2 rounded-full bg-lime-deep" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <span className="rounded-full bg-lime px-4 py-2 text-[0.9rem] font-semibold text-ink">{p.price}</span>
                </div>
              </FadeIn>
            ))}
          </ul>
        </div>
      </section>

      <Quote t={t.quote} />
      <CtaBlock lang={lang} t={t.cta} />
    </PageShell>
  );
}
