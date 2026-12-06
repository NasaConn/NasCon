import type { Metadata } from "next";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Join NasCon — the campus social platform for Nasarawa State students.",
};

export default function SignUpPage() {
  return <SignUpForm />;
}
