import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Button } from "@/components/Button";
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
        <header className="wrap flex h-20 items-center md:h-24">
          <Logo href="/en" />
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
