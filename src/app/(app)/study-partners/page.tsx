import type { Metadata } from "next";

export const metadata: Metadata = { title: "Study Partners" };

export default function StudyPartnersPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-(--foreground)">Study Partners</h1>
      <p className="mt-2 text-sm text-zinc-500">Study-partner discovery — implemented in Phase 3.</p>
    </div>
  );
}
