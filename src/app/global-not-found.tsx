import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Button } from "@/components/Button";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { StatusPage } from "@/components/StatusPage";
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
        <header className="fixed inset-x-0 top-0 z-50">
          <div className="wrap flex h-[72px] items-center justify-between md:h-[84px]">
            <Logo href="/en" />
            <nav aria-label="Main" className="flex items-center gap-6 md:gap-9">
              {[
                ["/en/work", "work"],
                ["/en#services", "services"],
                ["/en/about", "about"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="link-line hidden text-[1.05rem] font-semibold tracking-[-0.02em] sm:inline-block">
                  {label}
                </Link>
              ))}
              <Button href="/en/contact" variant="ink" className="text-[0.95rem]">
                let&apos;s talk
              </Button>
            </nav>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="outline-none">
          <StatusPage
            code="404"
            title="we lost the connection"
            text="This page doesn't exist, or it moved. The work and the people behind it are still right where you left them."
          >
            <Button href="/en" variant="ink">
              back home
            </Button>
            <Button href="/en/work" variant="line">
              see our work
            </Button>
          </StatusPage>
        </main>
      </body>
    </html>
  );
}
