export type Media =
  | { type: "image"; src: string; alt: string; width: number; height: number }
  | { type: "video"; src: string; poster: string; alt: string; width: number; height: number };

export type Case = {
  slug: string;
  sector: string;
  title: string;
  /** One word of the title, set in the lime highlighter on the case page. */
  highlight?: string;
  summary: string;
  /** Short client or project name shown on work cards. */
  brand: string;
  /** What we delivered, shown as chips on the work overview. */
  deliverables: string[];
  client: string;
  services: string[];
  year: string;
  cover: Media;
  /** Plays on hover in work cards. */
  hoverVideo?: string;
  challenge: string;
  approach: string;
  createdTitle: string;
  gallery: Media[];
  behindTheScenes?: { title: string; text: string; media: Media[] };
  result: string;
  /** One-line outcome: the line under the title on the work overview and the results headline. */
  outcome: string;
  /** Result tiles. Only true facts: swap in real numbers (views, reach, bookings) once the client shares them. */
  stats: { value: string; label: string }[];
};

export type Service = {
  name: string;
  text: string;
  items: string[];
};

export type Dictionary = {
  consent: { text: string; accept: string; decline: string };
  pageMeta: { work: string; services: string; about: string; contact: string };
  meta: { title: string; description: string };
  nav: { work: string; services: string; about: string; contact: string; cta: string; menu: string; close: string; skip: string };
  hero: { before: string; words: string[]; sub: string; primary: string; secondary: string; reel: string };
  statement: string;
  work: { title: string; sub: string; all: string; view: string; more: string; made: string };
  services: { title: string; sub: string; list: Service[] };
  process: { title: string; steps: { name: string; text: string }[] };
  numbers: { value: string; label: string; text: string }[];
  quote: { title: string; text: string; by: string };
  cta: { title: string; sub: string; primary: string; secondary: string };
  footer: { tagline: string; site: string; contact: string; social: string; location: string; rights: string; top: string; credit: string };
  workPage: { title: string; sub: string };
  servicesPage: {
    title: string;
    sub: string;
    included: string;
    packagesTitle: string;
    packagesSub: string;
    price: string;
    packages: { name: string; text: string; items: string[] }[];
  };
  casePage: { back: string; client: string; sector: string; services: string; year: string; challenge: string; approach: string; result: string; next: string; handled: string; content: string; results: string };
  about: {
    title: string;
    intro: string;
    story: { title: string; text: string }[];
    teamTitle: string;
    teamSub: string;
    team: { name: string; role: string; photo: Media }[];
    valuesTitle: string;
    values: { name: string; text: string }[];
  };
  contact: {
    title: string;
    sub: string;
    fields: { name: string; company: string; email: string; phone: string; website: string; need: string; budget: string; source: string; message: string; messagePlaceholder: string };
    needs: string[];
    budgets: string[];
    sources: string[];
    send: string;
    sent: { title: string; text: string };
    sourceThanks: string;
    privacy: string;
    sending: string;
    invalid: { name: string; email: string };
    error: string;
    mailto: { title: string; text: string; button: string };
    book: { title: string; text: string; load: string; frameTitle: string; fallback: string; fallbackLink: string };
    details: { email: string; call: string; callLabel: string; location: string; reply: string; replyValue: string };
  };
  cases: Case[];
};
