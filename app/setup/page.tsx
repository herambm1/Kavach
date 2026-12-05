import type { Metadata } from "next";
import { SetupClient } from "./SetupClient";

export const metadata: Metadata = { title: "Family setup | Kavach" };

export default function SetupPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10">
      <SetupClient />
    </main>
  );
}
