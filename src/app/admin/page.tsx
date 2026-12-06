import type { Metadata } from "next";
import Link from "next/link";
import { getAdminStats } from "@/actions/admin";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = { title: "Admin – Overview" };

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  if (!stats) {
    return (
      <Container className="py-6">
        <p className="text-sm text-[var(--text-muted)]">
          Unable to load stats. Are you signed in as an administrator?
        </p>
      </Container>
    );
  }

  const cards = [
    { label: "Open reports",  value: stats.openReports,   href: "/admin/reports",     accent: stats.openReports > 0 },
    { label: "Pending appeals", value: stats.pendingAppeals, href: "/admin/appeals",  accent: stats.pendingAppeals > 0 },
    { label: "Suspended users", value: stats.suspendedUsers, href: "/admin/users?filter=suspended" },
    { label: "Banned users",   value: stats.bannedUsers,  href: "/admin/users?filter=banned" },
    { label: "Total users",    value: stats.totalUsers,   href: "/admin/users" },
    { label: "Active users",   value: stats.activeUsers,  href: "/admin/users" },
    { label: "Active matches", value: stats.totalMatches,  href: null },
    { label: "Resolved reports", value: stats.resolvedReports, href: "/admin/reports?status=resolved" },
  ];

  return (
    <Container size="2xl" className="py-6">
      <PageHeader
        title="Moderation overview"
        description="Platform health at a glance."
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((c) => {
          const content = (
            <Card
              className={`p-5 transition-colors ${
                c.href ? "hover:border-[var(--border-strong)]" : ""
              } ${c.accent ? "border-[rgba(248,113,113,0.3)]" : ""}`}
            >
              <p className="text-3xl font-bold text-[var(--text-primary)]">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {c.label}
              </p>
              {c.accent && (
                <Badge variant="error" size="sm" className="mt-2">Needs attention</Badge>
              )}
            </Card>
          );
          return c.href ? (
            <Link key={c.label} href={c.href}>{content}</Link>
          ) : (
            <div key={c.label}>{content}</div>
          );
        })}
      </div>
    </Container>
  );
}
