import Image from "next/image";
import Link from "next/link";

/**
 * On hover the black mark stretches into a pill behind the wordmark, which turns lime:
 * the "c." and "cnncted" become one connected logo.
 */
export function Logo({ href, label = "Cnncted home" }: { href: string; label?: string }) {
  return (
    <Link href={href} aria-label={label} className="group relative isolate inline-flex items-center gap-2.5 rounded-full pr-4">
      {/* Starts exactly as big as the round mark, then opens to the right. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-full bg-ink transition-[clip-path] duration-700 ease-(--ease-out-expo) [clip-path:inset(0_calc(100%-2.25rem)_0_0_round_999px)] group-hover:[clip-path:inset(0_0_0_0_round_999px)] group-focus-visible:[clip-path:inset(0_0_0_0_round_999px)] motion-reduce:transition-none md:[clip-path:inset(0_calc(100%-2.5rem)_0_0_round_999px)] md:group-hover:[clip-path:inset(0_0_0_0_round_999px)] md:group-focus-visible:[clip-path:inset(0_0_0_0_round_999px)]"
      />
      <Image
        src="/media/logo-mark.png"
        alt=""
        width={40}
        height={40}
        priority
        className="size-9 rounded-full transition-transform duration-700 ease-(--ease-out-expo) group-hover:rotate-[-24deg] md:size-10"
      />
      <span className="text-[1.45rem] font-extrabold tracking-[-0.06em] transition-colors duration-500 ease-(--ease-out-expo) group-hover:text-lime group-focus-visible:text-lime md:text-[1.6rem]">
        cnncted
      </span>
    </Link>
  );
}
