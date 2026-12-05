import { BRAND } from "@/lib/brand";

/** Temporary holding page; the full landing page is built in step 7. */
export default function Home() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-16">
      <h1 className="max-w-[14ch] font-display text-5xl font-semibold leading-[1.08] sm:text-[72px] sm:leading-[76px]">
        The voice sounds real. The script never is.
      </h1>
      <p className="mt-6 max-w-[64ch] text-ink-2">{BRAND.tagline}</p>
    </main>
  );
}
