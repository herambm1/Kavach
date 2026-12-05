import type { Metadata } from "next";
import { GuardClient } from "./GuardClient";

export const metadata: Metadata = { title: "Guard my call | Kavach" };

export default function GuardPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10">
      <GuardClient />
    </main>
  );
}
