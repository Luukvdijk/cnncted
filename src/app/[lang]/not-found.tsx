import { Button } from "@/components/Button";
import { StatusPage } from "@/components/StatusPage";

export default function NotFound() {
  return (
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
  );
}
