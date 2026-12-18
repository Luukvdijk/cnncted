import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getDictionary, isLocale, locales, site } from "@/content";
import { jsonLd, pageMeta, SITE_URL } from "@/lib/seo";
import { ServiceWorker } from "@/components/ServiceWorker";
import { Analytics } from "@/components/Analytics";
import { Loader } from "@/components/Loader";
import "../globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    ...pageMeta({ path: `/${lang}`, description: t.meta.description, image: "/og/home.png" }),
    title: { default: t.meta.title, template: "%s | Cnncted" },
    // Preview on luukvandijk.com: kept out of search until it moves to cnnctedmedia.com.
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <html lang={lang} className={schibsted.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": ["Organization", "ProfessionalService"],
                "@id": `${SITE_URL}/#org`,
                name: "Cnncted",
                alternateName: "Cnncted Media",
                url: SITE_URL,
                logo: `${SITE_URL}/icon-512.png`,
                image: `${SITE_URL}/og/home.png`,
                email: site.email,
                description: t.meta.description,
                address: { "@type": "PostalAddress", addressLocality: "Amsterdam", addressCountry: "NL" },
                areaServed: "NL",
                knowsAbout: t.services.list.flatMap((x) => x.items),
                sameAs: [site.instagram, site.linkedin],
                hasOfferCatalog: {
                  "@type": "OfferCatalog",
                  name: "Services",
                  itemListElement: t.services.list.map((x) => ({
                    "@type": "Offer",
                    itemOffered: { "@type": "Service", name: x.name, description: x.text },
                  })),
                },
              },
              { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: "Cnncted", inLanguage: lang, publisher: { "@id": `${SITE_URL}/#org` } },
            ],
          })}
        />
      </head>
      <body>
        <Loader />
        <a href="#main" className="skip-link">
          {t.nav.skip}
        </a>
        <SmoothScroll>
          <Header lang={lang} t={t.nav} />
          {children}
          <ServiceWorker />
          <Analytics t={t.consent} />
        </SmoothScroll>
      </body>
    </html>
  );
}
