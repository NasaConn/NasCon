import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReports, getAdminUserDetail } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { formatRelativeTime, capitalise } from "@/lib/utils/formatters";
import { ResolveForm } from "./resolve-form";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Admin – Report detail" };

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // getReports returns only open/resolved — fetch all and find
  const [open, resolved] = await Promise.all([
    getReports("open"),
    getReports("resolved"),
  ]);
  const report = open.find((r) => r.id === id) ?? resolved.find((r) => r.id === id);

  if (!report) notFound();

  const reportedUser = await getAdminUserDetail(report.reportedId);

  return (
    <Container size="content" className="py-6">
      <Link
        href="/admin/reports"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to reports
      </Link>

      <PageHeader
        title={`${capitalise(report.reason.replace("_", " "))} report`}
        description={`Filed ${formatRelativeTime(report.createdAt)}`}
      />

      <div className="flex flex-col gap-4">
        {/* Report details */}
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Report details
          </h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Reason</dt>
              <dd><Badge variant="warning" size="sm">{capitalise(report.reason.replace("_", " "))}</Badge></dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Target</dt>
              <dd className="text-[var(--text-secondary)]">
                {report.targetType === "profile" ? "Whole profile" : `${capitalise(report.targetType)} (${report.targetRef?.slice(0, 8) ?? "—"}…)`}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Reported by</dt>
              <dd className="text-[var(--text-secondary)]">{report.reporterName ?? "Unknown"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Status</dt>
              <dd><Badge variant={report.status === "resolved" ? "success" : "primary"} size="sm">{report.status}</Badge></dd>
            </div>
          </dl>

          {report.description && (
            <div className="mt-4">
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Reporter&apos;s description</p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed rounded-[var(--radius-lg)] bg-[var(--bg-input)] border border-[var(--border)] p-3.5">
                {report.description}
              </p>
            </div>
          )}

          {report.contentSnapshot && (
            <div className="mt-4">
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-1.5">
                Reported content snapshot
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed rounded-[var(--radius-lg)] bg-[var(--bg-input)] border border-[var(--border)] p-3.5">
                {report.contentSnapshot}
              </p>
              <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                Snapshots are stored at report time — moderators cannot browse conversations.
              </p>
            </div>
          )}
        </Card>

        {/* Reported user */}
        {reportedUser && (
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Reported user
              </h2>
              <Link
                href={`/admin/users/${reportedUser.id}`}
                className="text-xs text-[var(--brand)] hover:underline"
              >
                View full profile →
              </Link>
            </div>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Name</dt>
                <dd className="text-[var(--text-secondary)]">{reportedUser.displayName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Institution</dt>
                <dd className="text-[var(--text-secondary)]">{reportedUser.institution ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Joined</dt>
                <dd className="text-[var(--text-secondary)]">
                  {new Date(reportedUser.createdAt).toLocaleDateString("en-NG")}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Total reports</dt>
                <dd>
                  <Badge variant={reportedUser.reportCount > 2 ? "error" : "default"} size="sm">
                    {reportedUser.reportCount}
                  </Badge>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Current status</dt>
                <dd className="flex gap-1.5">
                  {reportedUser.isBanned && <Badge variant="error" size="sm">Banned</Badge>}
                  {reportedUser.isSuspended && <Badge variant="warning" size="sm">Suspended</Badge>}
                  {!reportedUser.isBanned && !reportedUser.isSuspended && (
                    <Badge variant="success" size="sm">Active</Badge>
                  )}
                </dd>
              </div>
            </dl>
          </Card>
        )}

        {/* Resolution */}
        {report.status === "open" ? (
          <ResolveForm reportId={report.id} reportedId={report.reportedId} />
        ) : (
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
              Resolution
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Action taken: <strong>{report.actionTaken ?? "none"}</strong>
            </p>
          </Card>
        )}
      </div>
    </Container>
  );
}
