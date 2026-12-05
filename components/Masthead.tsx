import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { Fingerprint } from "./art/Fingerprint";

const LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/check", label: "Check a recording" },
  { href: "/setup", label: "Family setup" },
];

/** Newspaper-style masthead shown on every page. */
export function Masthead() {
  return (
    <header className="mx-auto max-w-[1200px] px-4 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-ink pb-2">
        <Link href="/" className="flex items-center gap-2 font-display text-[32px] font-semibold leading-none">
          <Fingerprint className="h-8 w-7 text-ink" />
          {BRAND.name}
        </Link>
        <span className="label-mono hidden text-ink-2 sm:block">{BRAND.mastheadTag}</span>
      </div>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-rule py-3 text-[15px] leading-[22px]">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="underline-offset-4 hover:underline">
            {l.label}
          </Link>
        ))}
        <Link href="/guard" className="ml-auto font-semibold text-trust underline-offset-4 hover:underline">
          Guard a call →
        </Link>
      </nav>
    </header>
  );
}
