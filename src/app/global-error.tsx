"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/StatusPage";
import "./globals.css";

/** Last resort when even the layout fails: no fonts or header, the same message. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main>
          <StatusPage
            code="500"
            title="something broke on our side"
            text="The site hit an error while loading. Try it again; if it keeps happening, email us at info@cnnctedmedia.com."
          >
            <button type="button" onClick={reset} className="btn btn-ink">
              <span className="btn-dot" aria-hidden="true" />
              <span>try again</span>
            </button>
            {/* A full reload on purpose: the app itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/en" className="btn btn-line">
              <span className="btn-dot" aria-hidden="true" />
              <span>back home</span>
            </a>
          </StatusPage>
        </main>
      </body>
    </html>
  );
}
