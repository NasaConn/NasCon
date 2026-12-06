import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "./sign-in-form";
import { Spinner } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your NasCon account.",
};

export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center py-12">
        <Spinner size="md" className="text-[var(--brand)]" />
      </div>
    }>
      <SignInForm />
    </Suspense>
  );
}
