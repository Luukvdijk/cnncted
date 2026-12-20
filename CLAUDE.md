@AGENTS.md

# Cnncted (concept)

Concept website for Cnncted, a creative marketing agency from Amsterdam (owner Floris; current site cnnctedmedia.com, static HTML). Built 2026-10-31 as a sales concept; business context lives in ATLAS (`Projects/Cnncted.md`).

- Production: https://www.cnnctedmedia.com (since 2026-12-19; the bare cnnctedmedia.com 308-redirects to www). cnncted.luukvandijk.com now serves the `dev` branch and sits behind Vercel login, so link previews and crawlers can't read it. Vercel project `cnncted` is connected to github.com/Luukvdijk/cnncted: every push to `main` deploys to production.
- Work branch is `dev` (Luuk, 2026-12-19): commit and push there, never straight to `main`. `dev` pushes get a Vercel preview; merge to `main` only when Luuk asks.
- Next.js 16 App Router, Tailwind v4, GSAP (ScrollTrigger, SplitText) and Lenis for motion. Run with preview entry `cnncted` (port 5185).
- Routes live under `src/app/[lang]` so Dutch can be added later: add `nl` to `locales` in `src/content/site.ts` and a `src/content/nl.ts` typed as `Dictionary`. Only `en` exists now; `/` redirects to `/en` (next.config.ts).
- All copy, cases and media references: `src/content/en.ts`. Case pages are generated from `cases`. `/[lang]/services` shows the four disciplines (`services.list`) plus the three packages from the 2026-11-03 meeting (`servicesPage.packages`, price on request).
- Media in `public/media/`: photos resized from their old site, the showreel and case clips cut from their 4K files with ffmpeg (no audio).
- Page transitions use React `<ViewTransition>` (`PageShell`), work card covers morph into the case hero (`case-<slug>` names).
- Visual system: white base, ink `#0e0e10`, lime `#d6ff3f` from the logo dot, Schibsted Grotesk, lowercase headings that end in the lime dot (`<Dot />`). No eyebrow labels.
- In a hidden browser pane requestAnimationFrame does not run, so GSAP never ticks. In dev, `gsap` is on `window`: `setInterval(() => gsap.ticker.tick(), 30)` drives it for testing.
- `SITE_URL` (`src/lib/seo.ts`, used by metadata, JSON-LD, sitemap, robots and `/llms.txt`) comes from the `SITE_URL` env var, defaulting to https://www.cnnctedmedia.com; a bare cnnctedmedia.com value is mapped to www, because canonicals and og:image must not point at a redirect. `robots` is still noindex in `src/app/[lang]/layout.tsx` until Luuk says to open the site to search. After a visual change, regenerate `public/og/*.png` (awwwards `og.mjs`, one per page).
- Contact form: server action `src/app/[lang]/contact/actions.ts` sends through Resend when `RESEND_API_KEY` is set (`CONTACT_TO` defaults to info@cnnctedmedia.com, `CONTACT_FROM` to website@cnnctedmedia.com (domain verified in Resend, eu-west-1, 2026-12-19)). Without a key it opens a prefilled email to info@ instead. Bot check: Cloudflare Turnstile (invisible, shows a checkbox only when Cloudflare doubts) when both `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are set; a rejected token blocks the message, an unreachable Cloudflare lets it through. Test keys: site `1x00000000000000000000AA` (pass) or `3x00000000000000000000FF` (forced checkbox), secret `1x0000000000000000000000000000000AA` (pass) or `2x0000000000000000000000000000000AA` (fail).
- Analytics: GA4 via `NEXT_PUBLIC_GA_ID` (`src/components/Analytics.tsx`), loaded only after the cookie banner's "fine". Events: `generate_lead` on a sent form, `lead_source` from the "How did you find us?" picker on the success screen (that answer is not in the email).
- Loader (`src/components/Loader.tsx`): an inline script builds a lime screen with a counter tied to the fonts (0.7 to 1.4 s) and removes it afterwards. Only on a first visit that lands on the home page, skipped under reduced motion. React never owns the node (it resets `<html>` attributes on hydration). The hero intro waits for it (`afterLoader` in `src/lib/loader.ts`). The showreel starts on the first scroll, tap or key press, so the poster stays the LCP.
- Booking: Calendly is embedded on `/en/contact#book` (`src/components/Booking.tsx`), loaded on click so no Calendly cookies before that. All "book a call" links point there. Events: `calendly_open`, `book_call`.
- No cursor follower (Luuk's rule in ATLAS Design preferences): project cards show a "view" label inside the card on hover.
- SEO/AEO: per-page metadata via `pageMeta()` in `src/lib/seo.ts`, JSON-LD in the layout (Organization, WebSite) and case pages (CreativeWork, BreadcrumbList), `public/llms.txt`, sitemap, robots, manifest, favicon.
- Error states: `src/app/global-not-found.tsx`, `[lang]/not-found.tsx`, `[lang]/error.tsx`, `global-error.tsx`, and an offline page (`public/offline.html`, served by `public/sw.js`).
- No em-dashes or en-dashes anywhere.
