import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy, Mail, ShieldCheck, ChevronDown } from "lucide-react";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Help & support" };

const FAQS = [
  {
    q: "Why can't I see anyone in Discover?",
    a: "Discovery shows students from your institution by default. Try the 'All Nasarawa' scope in filters, or check your preferences — 'I want to meet' controls which genders appear in your feed.",
  },
  {
    q: "How do I pause my profile without deleting it?",
    a: "Go to Settings → Privacy and toggle 'Appear in discovery' off. Your profile is hidden from feeds but you keep all matches and conversations.",
  },
  {
    q: "Someone is making me uncomfortable. What do I do?",
    a: "Report them from their profile (or any specific message) and block them. Reports are reviewed by our moderation team, usually within 24 hours, and are never shown to the reported person.",
  },
  {
    q: "My account was suspended. How do I appeal?",
    a: "You'll see an appeal form when you try to sign in. Describe what happened — a human moderator reviews every appeal within 48 hours.",
  },
  {
    q: "How do I delete my account?",
    a: "Settings → Delete account. Deletion is permanent: your profile, photos, matches, and messages are removed immediately and cannot be recovered.",
  },
  {
    q: "Can I change my institution?",
    a: "Institution is fixed at registration to keep communities genuine. If you transferred schools, contact support and we'll move your account.",
  },
] as const;

export default function SupportPage() {
  return (
    <Container size="narrow" className="py-6">
      <PageHeader
        title="Help & support"
        description="Answers to common questions, and how to reach us."
      />

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-1.5">
            <Mail className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Contact support
            </h2>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            We reply within 24 hours on weekdays.
          </p>
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="text-sm text-[var(--brand)] hover:underline"
          >
            {siteConfig.supportEmail}
          </a>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-1.5">
            <ShieldCheck className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Safety centre
            </h2>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            Guidelines, reporting, and staying safe.
          </p>
          <Link href="/safety" className="text-sm text-[var(--brand)] hover:underline">
            Open community guidelines
          </Link>
        </Card>
      </div>

      {/* FAQ */}
      <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
        <LifeBuoy className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
        Frequently asked
      </h2>
      <div className="rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-card)] px-5">
        {FAQS.map((faq, i) => (
          <details
            key={faq.q}
            className={i < FAQS.length - 1 ? "border-b border-[var(--border)]" : ""}
          >
            <summary className="flex cursor-pointer items-center justify-between gap-3 py-4 text-sm font-medium text-[var(--text-primary)] list-none">
              {faq.q}
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform [[open]>&]:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-4 text-sm leading-relaxed text-[var(--text-muted)]">
              {faq.a}
            </p>
          </details>
        ))}
      </div>
    </Container>
  );
}
