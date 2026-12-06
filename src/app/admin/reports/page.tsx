import type { Metadata } from "next";
import Link from "next/link";
import { getReports } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Flag } from "lucide-react";
import { formatRelativeTime, capitalise } from "@/lib/utils/formatters";

export const metadata: Metadata = { title: "Admin – Reports" };

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeStatus = status === "resolved" ? "resolved" : "open";

  const reports = await getReports(activeStatus);

  return (
    <Container size="2xl" className="py-6">
      <PageHeader
        title="Report queue"
        description={`${reports.length} ${activeStatus} report${reports.length === 1 ? "" : "s"}`}
        action={
          <div className="flex gap-2">
            <Link href="/admin/reports?status=open">
              <Button size="sm" variant={activeStatus === "open" ? "primary" : "secondary"}>
                Open
              </Button>
            </Link>
            <Link href="/admin/reports?status=resolved">
              <Button size="sm" variant={activeStatus === "resolved" ? "primary" : "secondary"}>
                Resolved
              </Button>
            </Link>
          </div>
        }
      />

      {reports.length === 0 ? (
        <EmptyState
          icon={<Flag className="h-7 w-7" />}
          title={activeStatus === "open" ? "No open reports" : "No resolved reports yet"}
          description={
            activeStatus === "open"
              ? "The queue is clear. Reports submitted by users will appear here."
              : "Resolved reports will appear here for reference."
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {reports.map((r) => (
            <Link key={r.id} href={`/admin/reports/${r.id}`}>
              <Card className="p-4 hover:border-[var(--border-strong)] transition-colors mb-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={
                          r.reason === "threats" || r.reason === "underage" || r.reason === "scam"
                            ? "error" : "warning"
                        }
                        size="sm"
                      >
                        {capitalise(r.reason.replace("_", " "))}
                      </Badge>
                      <Badge variant="default" size="sm">
                        {r.targetType === "profile" ? "Profile" : r.targetType === "photo" ? "Photo" : "Message"}
                      </Badge>
                      {r.actionTaken && (
                        <Badge variant="info" size="sm">Action: {r.actionTaken}</Badge>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                      {r.reportedName ?? "Unknown user"}{" "}
                      <span className="font-normal text-[var(--text-muted)]">
                        reported by {r.reporterName ?? "unknown"}
                      </span>
                    </p>
                    {r.description && (
                      <p className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2">
                        {r.description}
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                    {formatRelativeTime(r.createdAt)}
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
