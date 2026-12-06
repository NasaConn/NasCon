import type { Metadata } from "next";
import { getAuditLogs } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ScrollText } from "lucide-react";
import { formatRelativeTime, capitalise } from "@/lib/utils/formatters";

export const metadata: Metadata = { title: "Admin – Audit log" };

const ACTION_VARIANTS: Record<string, "error" | "warning" | "success" | "default"> = {
  ban: "error",
  suspend: "warning",
  unban: "success",
  unsuspend: "success",
  report_resolve: "default",
  appeal_resolve: "default",
  note: "default",
};

export default async function AuditPage() {
  const logs = await getAuditLogs();

  return (
    <Container size="content" className="py-6">
      <PageHeader
        title="Audit log"
        description="Every moderation action, permanently recorded."
      />

      {logs.length === 0 ? (
        <EmptyState
          icon={<ScrollText className="h-7 w-7" />}
          title="No audit entries yet"
          description="Moderation actions will appear here."
        />
      ) : (
        <ol className="flex flex-col gap-3" role="list">
          {logs.map((log) => (
            <li key={log.id}>
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={ACTION_VARIANTS[log.action] ?? "default"}
                        size="sm"
                      >
                        {log.action.replace(/_/g, " ")}
                      </Badge>
                      <span className="text-xs text-[var(--text-muted)]">
                        {capitalise(log.targetType)} · {log.targetId.slice(0, 8)}…
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{log.actorName}</strong>{" "}
                      acted on {capitalise(log.targetType)}
                      {log.targetProfileId ? ` (user ${log.targetProfileId.slice(0, 8)}…)` : ""}
                    </p>
                    {log.notes && (
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        “{log.notes}”
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                    {formatRelativeTime(log.createdAt)}
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </Container>
  );
}
