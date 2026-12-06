import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmailForm } from "./verify-email-form";
import { Spinner } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Verify your email address to activate your NasCon account.",
};

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center py-12">
        <Spinner size="md" className="text-[var(--brand)]" />
      </div>
    }>
      <VerifyEmailForm />
    </Suspense>
  );
}
