import type { Metadata } from "next";
import { Suspense } from "react";
import { AppealClient } from "./appeal-client";
import { Spinner } from "@/components/ui/spinner";

export const metadata: Metadata = { title: "Account suspended" };

export default function SuspendedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Spinner size="md" className="text-[var(--brand)]" />
        </div>
      }
    >
      <AppealClient />
    </Suspense>
  );
}
