import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminUserDetail } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { capitalise } from "@/lib/utils/formatters";
import { UserActions } from "./user-actions";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Admin – User detail" };

export default async function AdminUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getAdminUserDetail(id);

  if (!user) notFound();

  return (
    <Container size="narrow" className="py-6">
      <Link
        href="/admin/users"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to users
      </Link>

      <PageHeader
        title={user.displayName}
        description={`${user.institution ?? "No institution"}${user.department ? ` · ${user.department}` : ""}${user.level ? `, ${user.level}L` : ""}`}
      />

      <div className="flex flex-col gap-4">
        {/* Status card */}
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Status</h2>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {user.isBanned && <Badge variant="error">Banned</Badge>}
            {user.isSuspended && !user.isBanned && <Badge variant="warning">Suspended</Badge>}
            {!user.isBanned && !user.isSuspended && user.isActive && (
              <Badge variant="success">Active</Badge>
            )}
            <Badge variant="default">{user.gender === "prefer_not_to_say" ? "—" : capitalise(user.gender)}</Badge>
            <Badge variant="default">{capitalise(user.connectionType)}</Badge>
          </div>

          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Joined</dt>
              <dd className="text-[var(--text-secondary)]">
                {new Date(user.createdAt).toLocaleDateString("en-NG")}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Reports against</dt>
              <dd>
                <Badge variant={user.reportCount > 2 ? "error" : "default"} size="sm">
                  {user.reportCount}
                </Badge>
              </dd>
            </div>
            {user.banReason && (
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Ban reason</dt>
                <dd className="text-[var(--color-error)] text-right">{user.banReason}</dd>
              </div>
            )}
            {user.suspensionReason && (
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Suspension reason</dt>
                <dd className="text-[var(--color-warning)] text-right">{user.suspensionReason}</dd>
              </div>
            )}
          </dl>

          {user.bio && (
            <div className="mt-4">
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Bio</p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed rounded-[var(--radius-lg)] bg-[var(--bg-input)] border border-[var(--border)] p-3.5">
                {user.bio}
              </p>
            </div>
          )}
        </Card>

        {/* Moderation actions */}
        <UserActions
          userId={user.id}
          isSuspended={user.isSuspended}
          isBanned={user.isBanned}
        />
      </div>
    </Container>
  );
}
