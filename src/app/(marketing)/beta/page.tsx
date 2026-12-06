/**
 * Private beta landing page — /beta
 *
 * Shown to prospective students and campus ambassadors before
 * public launch. Collects email addresses for the waitlist.
 * No external marketing service needed — Supabase handles storage.
 */
import type { Metadata } from "next";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/landing/footer";
import { BetaForm } from "./beta-form";
import { siteConfig } from "@/lib/config";
import { Card } from "@/components/ui/card";
import {
  ShieldCheck, Users, MessageCircle, Heart, GraduationCap,
} from "lucide-react";

export const metadata: Metadata = {
  title: `NasCon Private Beta — Join the waitlist`,
  description:
    `NasCon is launching at Nasarawa State tertiary institutions. ` +
    `Join the waitlist to be among the first students on the platform.`,
  robots: { index: false }, // keep beta page out of search engines
};

const INSTITUTIONS = [
  "Isa Mustapha Agwai Polytechnic (IMAP), Lafia",
  "Federal University of Lafia (FULAFIA)",
  "Nasarawa State University (NSUK), Keffi",
  "College of Agriculture Lafia (COA)",
  "College of Health Sciences and Technology Lafia",
  "College of Nursing Sciences Lafia",
];

const FEATURES = [
  { icon: GraduationCap, text: "Only verified students from your institution" },
  { icon: ShieldCheck,   text: "Face liveness check — no fake profiles" },
  { icon: Heart,         text: "Romantic, friendship and study connections" },
  { icon: MessageCircle, text: "Private realtime messaging after matching" },
  { icon: Users,         text: "Discovery, likes, and mutual matching" },
];

export default function BetaPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-14">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-brand)] bg-[var(--brand-muted)] px-4 py-1.5 text-xs font-medium text-[var(--brand)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)] animate-pulse-soft" aria-hidden="true" />
          Private beta — Nasarawa State, Nigeria
        </div>

        {/* Headline */}
        <h1 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          NasCon is launching.<br />
          <span className="text-[var(--brand)]">Be the first.</span>
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-muted)]">
          {siteConfig.description} We are running a private beta at six institutions
          in Lafia and Keffi. Leave your student email below and you will be
          among the first people on the platform.
        </p>

        {/* Sign-up form */}
        <div className="mt-8">
          <BetaForm />
        </div>

        {/* Features */}
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.text} className="flex items-start gap-3 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span className="text-sm text-[var(--text-secondary)]">{f.text}</span>
              </div>
            );
          })}
        </div>

        {/* Institutions */}
        <Card className="mt-10 p-6">
          <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            Beta institutions (Nasarawa State)
          </h2>
          <ul className="flex flex-col gap-2" role="list">
            {INSTITUTIONS.map((inst) => (
              <li key={inst} className="flex items-start gap-2 text-sm text-[var(--text-muted)]">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                {inst}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Students must be 18 or older and currently enrolled. Identity
            confirmed by face liveness check — no school ID upload required.
          </p>
        </Card>
      </main>
      <Footer />
    </>
  );
}
