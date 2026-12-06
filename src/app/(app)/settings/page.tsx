import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  UserRound, Lock, Bell, ShieldCheck, Ban, CreditCard,
  LifeBuoy, ScrollText, FileText, BadgeCheck, Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getMySettings } from "@/actions/settings";
import { getMyBlockedUsers } from "@/actions/safety";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Settings" };

const SECTIONS = [
  {
    href: "/profile/edit",
    icon: UserRound,
    title: "Profile",
    desc: "Edit your details, photos, interests and preferences.",
  },
  {
    href: "/settings/privacy",
    icon: Lock,
    title: "Privacy",
    desc: "Who sees your profile, pause discovery, blocked accounts.",
  },
  {
    href: "/settings/notifications",
    icon: Bell,
    title: "Notifications",
    desc: "Choose how we contact you about matches and messages.",
  },
  {
    href: "/settings/subscription",
    icon: CreditCard,
    title: "Subscription",
    desc: "Your plan and billing.",
    badge: "Free plan",
  },
  {
    href: "/settings/support",
    icon: LifeBuoy,
    title: "Help & support",
    desc: "FAQs, contact support, safety resources.",
  },
  {
    href: "/safety",
    icon: BadgeCheck,
    title: "Community guidelines",
    desc: "How we keep NasCon safe for everyone.",
  },
  {
    href: "/terms",
    icon: ScrollText,
    title: "Terms of service",
    desc: "The rules for using NasCon.",
  },
  {
    href: "/privacy",
    icon: FileText,
    title: "Privacy policy",
    desc: "What data we collect and how it is handled.",
  },
  {
    href: "/settings/account",
    icon: Trash2,
    title: "Delete account",
    desc: "Permanently remove your account and data.",
    danger: true,
  },
] as const;

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const [settings, blocked] = await Promise.all([
    getMySettings(),
    getMyBlockedUsers(),
  ]);

  return (
    <Container size="narrow" className="py-6">
      <PageHeader
        title="Settings"
        description="Manage your account, privacy and preferences."
      />

      {/* Account status summary */}
      <Card className="mb-5 p-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
            <span className="text-[var(--text-secondary)]">
              {settings?.showInDiscover
                ? "Discovery is on — you appear in other students' feeds"
                : "Discovery is paused — your profile is hidden from feeds"}
            </span>
          </div>
          <div className="flex gap-1.5">
            <Badge variant={settings?.showInDiscover ? "success" : "warning"} size="sm">
              {settings?.showInDiscover ? "Active" : "Paused"}
            </Badge>
            {blocked.length > 0 && (
              <Badge variant="default" size="sm">
                <Ban className="h-3 w-3" aria-hidden="true" />
                {blocked.length} blocked
              </Badge>
            )}
          </div>
        </div>
      </Card>

      {/* Sections */}
      <div className="flex flex-col gap-2">
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group flex items-start gap-4 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--border-strong)]"
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-lg)] ${
                "danger" in s && s.danger
                  ? "bg-[var(--color-error-muted)]"
                  : "bg-[var(--bg-elevated)]"
              }`}
            >
              <s.icon
                className={`h-4.5 w-4.5 ${
                  "danger" in s && s.danger
                    ? "text-[var(--color-error)]"
                    : "text-[var(--text-muted)]"
                }`}
                aria-hidden="true"
                style={{ height: "1.125rem", width: "1.125rem" }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm font-medium ${
                    "danger" in s && s.danger
                      ? "text-[var(--color-error)]"
                      : "text-[var(--text-primary)]"
                  }`}
                >
                  {s.title}
                </span>
                {"badge" in s && s.badge && (
                  <Badge variant="default" size="sm">{s.badge}</Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">{s.desc}</p>
            </div>
            <span
              className="self-center text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            >
              →
            </span>
          </Link>
        ))}
      </div>
    </Container>
  );
}
