import type { Metadata } from "next";
import Link from "next/link";
import { searchUsers } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users } from "lucide-react";

export const metadata: Metadata = { title: "Admin – Users" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const { q, filter } = await searchParams;
  const activeFilter =
    filter === "suspended" || filter === "banned" ? filter : "all";
  const query = q ?? "";

  const users = await searchUsers(query, activeFilter);

  return (
    <Container size="2xl" className="py-6">
      <PageHeader
        title="User search"
        description={`${users.length} user${users.length === 1 ? "" : "s"}`}
      />

      {/* Search + filters */}
      <form method="get" className="mb-5 flex flex-wrap gap-3 items-center">
        <Input
          name="q"
          defaultValue={query}
          placeholder="Search by display name…"
          className="max-w-xs"
        />
        <input type="hidden" name="filter" value={activeFilter} />
        <Button type="submit" size="sm" variant="secondary">Search</Button>

        <div className="flex gap-2 ml-auto">
          {(["all", "suspended", "banned"] as const).map((f) => (
            <Link key={f} href={`/admin/users?filter=${f}${query ? `&q=${encodeURIComponent(query)}` : ""}`}>
              <Button size="sm" variant={activeFilter === f ? "primary" : "secondary"}>
                {f === "all" ? "All" : f === "suspended" ? "Suspended" : "Banned"}
              </Button>
            </Link>
          ))}
        </div>
      </form>

      {users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No users found"
          description="Try a different search or filter."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {users.map((u) => (
            <Link key={u.id} href={`/admin/users/${u.id}`}>
              <Card className="p-4 hover:border-[var(--border-strong)] transition-colors mb-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {u.displayName}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {u.institution ?? "No institution"} · joined{" "}
                      {new Date(u.createdAt).toLocaleDateString("en-NG")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {u.isBanned && <Badge variant="error" size="sm">Banned</Badge>}
                    {u.isSuspended && !u.isBanned && <Badge variant="warning" size="sm">Suspended</Badge>}
                    {!u.isBanned && !u.isSuspended && u.isActive && (
                      <Badge variant="success" size="sm">Active</Badge>
                    )}
                    {!u.isActive && !u.isBanned && (
                      <Badge variant="default" size="sm">Inactive</Badge>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
