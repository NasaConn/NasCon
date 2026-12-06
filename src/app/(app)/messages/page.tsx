import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getThreads } from "@/actions/message";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRelativeTime, truncate } from "@/lib/utils/formatters";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const threads = await getThreads();

  const totalUnread = threads.reduce((sum, t) => sum + t.unreadCount, 0);

  return (
    <Container size="narrow" className="py-6">
      <PageHeader
        title="Messages"
        description={
          totalUnread > 0
            ? `${totalUnread} unread message${totalUnread === 1 ? "" : "s"}`
            : threads.length > 0
              ? `${threads.length} conversation${threads.length === 1 ? "" : "s"}`
              : "Your conversations"
        }
      />

      {threads.length === 0 ? (
        <EmptyState
          icon={<MessageCircle className="h-7 w-7" />}
          title="No conversations yet"
          description="Match with someone to start a conversation."
          action={
            <Link href="/discover">
              <Button size="sm">Discover people</Button>
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-[var(--border)]" role="list">
          {threads.map((thread) => (
            <li key={thread.threadId}>
              <Link
                href={`/messages/${thread.threadId}`}
                className="flex items-center gap-4 py-4 hover:bg-[var(--bg-elevated)] -mx-2 px-2 rounded-[var(--radius-lg)] transition-colors"
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <Avatar
                    src={thread.otherProfile.primaryPhotoUrl}
                    name={thread.otherProfile.displayName}
                    size="md"
                  />
                  {thread.unreadCount > 0 && (
                    <span
                      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand)] text-[9px] font-bold text-white"
                      aria-label={`${thread.unreadCount} unread`}
                    >
                      {thread.unreadCount > 9 ? "9+" : thread.unreadCount}
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm truncate ${
                        thread.unreadCount > 0
                          ? "font-semibold text-[var(--text-primary)]"
                          : "font-medium text-[var(--text-secondary)]"
                      }`}
                    >
                      {thread.otherProfile.displayName}
                    </span>
                    {thread.lastMessageAt && (
                      <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                        {formatRelativeTime(thread.lastMessageAt)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-0.5">
                    {thread.lastMessagePreview ? (
                      <p
                        className={`text-xs truncate ${
                          thread.unreadCount > 0
                            ? "text-[var(--text-secondary)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {truncate(thread.lastMessagePreview, 60)}
                      </p>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)] italic">
                        No messages yet — say hi!
                      </p>
                    )}
                    {!thread.matchIsActive && (
                      <Badge variant="warning" size="sm" className="shrink-0">
                        Unmatched
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Unread dot */}
                {thread.unreadCount > 0 && (
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--brand)]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
