import type { Metadata } from "next";
import { StatusClient } from "./StatusClient";

export const metadata: Metadata = { title: "System status | Kavach" };

export default function StatusPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10">
      <StatusClient />
    </main>
  );
}
