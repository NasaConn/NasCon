import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import {
  ShieldCheck, Heart, MessageCircle, Ban, Flag, Eye, Lock, UserCheck,
} from "lucide-react";

export const metadata: Metadata = { title: "Safety guidelines" };

const GUIDELINES = [
  {
    icon: UserCheck,
    title: "Be real",
    body: "Use photos of yourself. Never impersonate another person. Fake profiles are removed on first report confirmation.",
  },
  {
    icon: Heart,
    title: "Be respectful",
    body: "NasCon connects real students at real campuses. Harassment, hate speech, or pressure of any kind is not tolerated.",
  },
  {
    icon: MessageCircle,
    title: "Keep it on the platform",
    body: "Report and block anyone who pushes you to move to unknown links or pay anyone. NasCon staff never ask for money.",
  },
  {
    icon: Ban,
    title: "No means no",
    body: "If someone isn't interested, respect it and move on. Repeated unwanted contact after being ignored is harassment.",
  },
  {
    icon: Eye,
    title: "Respect privacy",
    body: "Don't share screenshots, personal details, or conversations from NasCon outside the platform without consent.",
  },
  {
    icon: Lock,
    title: "Protect your account",
    body: "Use a strong, unique password. NasCon staff will never ask for your password or verification codes.",
  },
];

export default function SafetyPage() {
  return (
    <Container size="content" className="py-6">
      <PageHeader
        title="Safety guidelines"
        description="How we keep NasCon safe — and how you can help."
      />

      {/* Intro */}
      <Card className="mb-6 p-5 border-[var(--border-brand)] bg-[var(--brand-muted)]/30">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[var(--brand)]" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            NasCon is for verified adults (18+) at participating Nasarawa State
            tertiary institutions. Everyone you meet here is a real student —
            treat them the way you&apos;d want to be treated on your own campus.
            Violating these guidelines can result in a warning, suspension, or
            permanent ban.
          </p>
        </div>
      </Card>

      {/* Guidelines grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {GUIDELINES.map((g) => {
          const Icon = g.icon;
          return (
            <Card key={g.title} className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-muted)]">
                  <Icon className="h-4.5 w-4.5 text-[var(--brand)]" aria-hidden="true" style={{ height: "1.125rem", width: "1.125rem" }} />
                </div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  {g.title}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {g.body}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Tools */}
      <Card className="mt-6 p-5">
        <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          Your safety tools
        </h2>
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex items-start gap-3">
            <Flag className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            <p className="text-[var(--text-muted)]">
              <strong className="text-[var(--text-secondary)]">Report</strong> —
              from any profile, photo, or message. Reports are anonymous to the
              reported user and reviewed by moderators.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Ban className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            <p className="text-[var(--text-muted)]">
              <strong className="text-[var(--text-secondary)]">Block</strong> —
              instantly hide someone from your discovery and messaging. They
              also stop seeing you.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            <p className="text-[var(--text-muted)]">
              <strong className="text-[var(--text-secondary)]">Unmatch</strong> —
              end a match and conversation at any time from your matches list.
            </p>
          </div>
        </div>
      </Card>

      {/* Links */}
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link href="/matches" className="text-[var(--brand)] hover:underline">
          Manage matches &amp; unmatching →
        </Link>
        <span className="text-[var(--text-muted)]">·</span>
        <Link href="/settings/account" className="text-[var(--brand)] hover:underline">
          Delete my account →
        </Link>
        <span className="text-[var(--text-muted)]">·</span>
        <a href="mailto:support@nascon.app" className="text-[var(--brand)] hover:underline">
          Contact support →
        </a>
      </div>
    </Container>
  );
}
