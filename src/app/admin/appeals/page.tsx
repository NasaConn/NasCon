import type { Metadata } from "next";
import { getAppeals } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { MessageSquareWarning } from "lucide-react";
import { formatRelativeTime, capitalise } from "@/lib/utils/formatters";
import { AppealResolveForm } from "./appeal-resolve-form";

export const metadata: Metadata = { title: "Admin – Appeals" };

export default async function AppealsPage() {
  const [pending, upheld, rejected] = await Promise.all([
    getAppeals("pending"),
    getAppeals("upheld"),
    getAppeals("rejected"),
  ]);

  return (
    <Container size="content" className="py-6">
      <PageHeader
        title="Account appeals"
        description={`${pending.length} pending appeal${pending.length === 1 ? "" : "s"}`}
      />

      {pending.length === 0 ? (
        <EmptyState
          icon={<MessageSquareWarning className="h-7 w-7" />}
          title="No pending appeals"
          description="Appeals from suspended or banned users will appear here."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {pending.map((a) => (
            <Card key={a.id} className="p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {a.displayName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {capitalise(a.appealType)} appeal · {formatRelativeTime(a.createdAt)}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {a.isBanned && <Badge variant="error" size="sm">Banned</Badge>}
                  {a.isSuspended && !a.isBanned && <Badge variant="warning" size="sm">Suspended</Badge>}
                </div>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed rounded-[var(--radius-lg)] bg-[var(--bg-input)] border border-[var(--border)] p-3.5">
                {a.message}
              </p>

              <AppealResolveForm appealId={a.id} />
            </Card>
          ))}
        </div>
      )}

      {/* Recently resolved */}
      {(upheld.length > 0 || rejected.length > 0) && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Recently resolved
          </h2>
          <div className="flex flex-col gap-3">
            {[...upheld, ...rejected].map((a) => (
              <Card key={a.id} className="p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-sm text-[var(--text-secondary)]">{a.displayName}</p>
                  <Badge variant={a.status === "upheld" ? "success" : "default"} size="sm">
                    {a.status === "upheld" ? "Upheld — restored" : "Rejected"}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </Container>
  );
}
