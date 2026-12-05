import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { CrimeTape } from "./CrimeTape";

/** Full-width ink band present on every page. */
export function SafetyFooter() {
  return (
    <>
    <CrimeTape />
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1200px] px-4 py-8">
        <p className="max-w-[64ch] text-[19px] leading-[30px]">
          Real police, banks and courts never arrest you or ask for money on a call.
        </p>
        <p className="label-mono mt-3 text-paper/80">
          Helpline {BRAND.helpline} · {BRAND.reportSite}
        </p>
        <p className="label-mono mt-3 text-paper/80">
          <Link href="/status" className="underline underline-offset-4">System status</Link>
        </p>
      </div>
    </footer>
    </>
  );
}
