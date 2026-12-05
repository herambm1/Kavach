import { BRAND } from "@/lib/brand";

/** Temporary holding page; the full landing page is built in step 7. */
export default function Home() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6">
      <header className="flex items-end justify-between border-b border-rule pb-2">
        <span className="font-display text-[32px] font-semibold leading-none">{BRAND.name}</span>
        <span className="font-mono text-[12px] uppercase leading-4 tracking-[0.08em] text-ink-2">
          {BRAND.mastheadTag}
        </span>
      </header>
      <h1 className="mt-16 max-w-[14ch] font-display text-5xl font-semibold leading-[1.08] sm:text-[72px] sm:leading-[76px]">
        The voice sounds real. The script never is.
      </h1>
      <p className="mt-6 max-w-[64ch] text-ink-2">{BRAND.tagline}</p>
    </main>
  );
}
