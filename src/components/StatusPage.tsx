import { Dot } from "./Dot";

/** Shared look for 404, error and offline states: a lime code block, a heading and a way back. */
export function StatusPage({
  code,
  title,
  text,
  children,
}: {
  code: string;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section className="wrap grid min-h-svh content-center gap-10 pt-28 pb-16 md:grid-cols-12 md:items-end md:gap-8 md:pt-32">
      <p aria-hidden="true" className="text-[clamp(5rem,19vw,17rem)] leading-[0.8] font-extrabold tracking-[-0.07em] md:col-span-6">
        <span className="inline-block rounded-[0.14em] bg-lime px-[0.16em] pt-[0.08em] pb-[0.12em]">{code}</span>
      </p>
      <div className="grid gap-8 md:col-span-6 md:pb-[0.4rem]">
        <h1 className="h2 max-w-[13ch] text-[clamp(2.5rem,5.4vw,5.6rem)]">
          {title}
          <Dot />
        </h1>
        <p className="lead max-w-lg text-grey">{text}</p>
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </section>
  );
}
