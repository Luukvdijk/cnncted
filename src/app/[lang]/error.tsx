"use client";

import { useEffect } from "react";
import { Button } from "@/components/Button";
import { StatusPage } from "@/components/StatusPage";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <StatusPage
        code="500"
        title="something broke on our side"
        text="This page hit an error while loading. Try it again; if it keeps happening, email us at info@cnnctedmedia.com and we'll sort it."
      >
        <button type="button" onClick={reset} className="btn btn-ink">
          <span className="btn-dot" aria-hidden="true" />
          <span>try again</span>
        </button>
        <Button href="/en" variant="line">
          back home
        </Button>
      </StatusPage>
    </main>
  );
}
