import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Button } from "@/components/Button";
import { Dot } from "@/components/Dot";
import { Logo } from "@/components/Logo";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  weight: ["400", "600", "800"],
});

export const metadata: Metadata = {
  title: "Page not found | Cnncted",
  description: "This page doesn't exist (anymore). Head back to the work or get in touch.",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={schibsted.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <header className="wrap flex h-20 items-center md:h-24">
          <Logo href="/en" />
        </header>
        <main id="main" tabIndex={-1} className="outline-none">
          <section className="wrap grid min-h-[calc(100svh-6rem)] content-center gap-10 pb-24">
            <p aria-hidden="true" className="text-[clamp(5rem,22vw,22rem)] leading-[0.8] font-extrabold tracking-[-0.07em]">
              <span className="inline-block rounded-[0.12em] bg-lime px-[0.08em] pb-[0.06em]">404</span>
            </p>
            <h1 className="h2 max-w-[13ch]">
              we lost the connection
              <Dot />
            </h1>
            <p className="lead max-w-lg text-grey">
              This page doesn&apos;t exist, or it moved. The work and the people behind it are still right where you left them.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href="/en" variant="ink">
                back home
              </Button>
              <Button href="/en/work" variant="line">
                see our work
              </Button>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
