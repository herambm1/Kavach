import type { Metadata } from "next";
import { CheckClient } from "./CheckClient";

export const metadata: Metadata = { title: "Check a recording | Kavach" };

export default function CheckPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10">
      <CheckClient />
    </main>
  );
}
