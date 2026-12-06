"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { siteConfig } from "@/lib/config";

const FAQS = [
  {
    q: "Who can join NasCon?",
    a: `NasCon is open to adults aged 18 and above who are currently enrolled at a participating tertiary institution in Nasarawa State. The first institution is ${siteConfig.defaultInstitution.name} (${siteConfig.defaultInstitution.shortName}) in ${siteConfig.defaultInstitution.city}. Additional institutions will be added over time.`,
  },
  {
    q: "Is NasCon free to use?",
    a: "Creating an account and completing your profile is free. Core features — browsing profiles, liking people, matching, and messaging — are available at no cost. We may introduce optional premium features in the future, but the core platform will remain accessible.",
  },
  {
    q: "What is the face verification check and why is it required?",
    a: "The face liveness check confirms that you are a real, live person — not a photo, video, or automated account. It is required for every member before their profile becomes visible to others. No government ID is needed. No biometric data is stored on our servers.",
  },
  {
    q: "Can other users see my face verification status?",
    a: "Other users see only a small verified badge on your profile. They cannot access any details about your verification, including when it was done or how it was completed.",
  },
  {
    q: "What information is visible on my profile?",
    a: "Your profile shows your display name, age, department, academic level, interests, bio, and photos you choose to upload. Your email address is never shown to other users. You control every element of your profile.",
  },
  {
    q: "Can someone message me without my permission?",
    a: "No. Direct messages are only possible between two users who have mutually liked each other. If only one person has liked the other, no messaging is possible. You can also block any user at any time.",
  },
  {
    q: "What happens when I report a user?",
    a: "Every report is reviewed by the NasCon moderation team. Depending on the nature of the report, actions can range from a warning to a permanent ban. You will not be identified as the reporter to the user being reported.",
  },
  {
    q: "How do I delete my account?",
    a: "You can delete your account at any time from your account settings. When you do, your profile, photos, matches, and messages are permanently and irreversibly removed from the platform. This complies with your rights under the Nigeria Data Protection Regulation (NDPR).",
  },
] as const;

function FAQItem({ question, answer, index }: { question: string; answer: string; index: number }) {
  const [open, setOpen] = useState(false);
  const id = `faq-${index}`;

  return (
    <div className="border-b border-[var(--border)] last:border-0">
      <button
        id={`${id}-btn`}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-4 py-5 text-left transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:text-[var(--text-primary)]"
      >
        <span className="text-sm font-medium text-[var(--text-primary)] leading-snug">
          {question}
        </span>
        <ChevronDown
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        className={cn(
          "overflow-hidden transition-all duration-300 ease-[var(--ease-out)]",
          open ? "max-h-96 pb-5 opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <p className="text-sm leading-relaxed text-[var(--text-muted)]">{answer}</p>
      </div>
    </div>
  );
}

export function FAQSection() {
  return (
    <section
      id="faq"
      className="px-4 py-20 sm:px-6"
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Frequently asked questions
          </p>
          <h2
            id="faq-heading"
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            Questions &amp; answers
          </h2>
          <p className="mt-4 text-base text-[var(--text-muted)]">
            Can&apos;t find what you&apos;re looking for?{" "}
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="text-[var(--brand)] hover:underline"
            >
              Email us
            </a>
            .
          </p>
        </div>

        {/* Accordion */}
        <div
          className="rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-card)] px-6"
          role="list"
        >
          {FAQS.map((faq, i) => (
            <FAQItem key={i} question={faq.q} answer={faq.a} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
