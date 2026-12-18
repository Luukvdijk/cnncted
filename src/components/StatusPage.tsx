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
    <section className="wrap grid min-h-[calc(100svh-6rem)] content-center gap-10 pt-28 pb-24 md:pt-32">
      <p aria-hidden="true" className="text-[clamp(5rem,22vw,22rem)] leading-[0.8] font-extrabold tracking-[-0.07em]">
        <span className="inline-block rounded-[0.12em] bg-lime px-[0.08em] pb-[0.06em]">{code}</span>
      </p>
      <h1 className="h2 max-w-[13ch]">
        {title}
        <Dot />
      </h1>
      <p className="lead max-w-lg text-grey">{text}</p>
      <div className="flex flex-wrap gap-3">{children}</div>
    </section>
  );
}
