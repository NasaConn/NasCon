"use client";

import React, {
  useCallback, useEffect, useRef, useState, useTransition,
} from "react";
import Link from "next/link";
import { ArrowLeft, Wifi, WifiOff } from "lucide-react";
import {
  sendMessage,
  markThreadRead,
  getMessages,
  type MessageRow,
  type SendMessageResult,
} from "@/actions/message";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { Avatar } from "@/components/ui/avatar";
import { ChatInput } from "@/components/messaging/chat-input";
import { Icebreakers } from "@/components/messaging/icebreakers";
import { ReportDialog } from "@/components/safety/report-dialog";
import { Spinner } from "@/components/ui/spinner";
import { formatRelativeTime } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils/cn";

type ThreadInfo = Awaited<ReturnType<typeof import("@/actions/message").getThreadInfo>>;

interface Props {
  threadId: string;
  viewerId: string;
  initialMessages: MessageRow[];
  hasMoreHistory: boolean;
  threadInfo: NonNullable<ThreadInfo>;
}

export function ConversationView({
  threadId,
  viewerId,
  initialMessages,
  hasMoreHistory,
  threadInfo,
}: Props) {
  const { otherProfile, matchIsActive } = threadInfo;

  const [icebreaker, setIcebreaker] = useState<string>("");
  const [icebreakerUsed, setIcebreakerUsed] = useState(false);
  const [loadingMore, startLoadMore] = useTransition();
  const [hasMore, setHasMore] = useState(hasMoreHistory);
  const bottomRef = useRef<HTMLDivElement>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    addOptimistic,
    confirmOptimistic,
    failOptimistic,
    connected,
  } = useRealtimeMessages({
    threadId,
    initialMessages,
    viewerId,
    onNewMessage: (msg) => {
      if (!msg.isOwn) {
        // Mark messages read when the conversation is open
        void markThreadRead(threadId);
      }
    },
  });

  // Scroll to bottom on mount and new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Mark read on mount
  useEffect(() => {
    void markThreadRead(threadId);
  }, [threadId]);

  // Load older messages when user scrolls to top
  const loadOlder = useCallback(() => {
    if (!hasMore || loadingMore || messages.length === 0) return;
    const oldest = messages[0];
    if (!oldest) return;

    // Store current scroll position before loading
    const list = listRef.current;
    const prevScrollHeight = list?.scrollHeight ?? 0;

    startLoadMore(async () => {
      const { messages: older, hasMore: more } = await getMessages(
        threadId, 30, oldest.sentAt,
      );
      if (older.length > 0) {
        // Prepend older messages — the hook manages dedup via seenIds
        // We just call addOptimistic for each; they already have real IDs
        older.reverse().forEach((m) => addOptimistic(m));
      }
      setHasMore(more);

      // Restore scroll position after prepend
      if (list) {
        const newScrollHeight = list.scrollHeight;
        list.scrollTop = newScrollHeight - prevScrollHeight;
      }
    });
  }, [hasMore, loadingMore, messages, threadId, addOptimistic]);

  // Intersection observer for infinite scroll upward
  useEffect(() => {
    const sentinel = topSentinelRef.current;
    if (!sentinel || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) loadOlder(); },
      { threshold: 0.1 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadOlder]);

  const handleSend = useCallback(async (content: string) => {
    // Create an optimistic message with a temporary ID
    const tempId = `temp-${Date.now()}-${Math.random()}`;
    const optimistic: MessageRow = {
      id:       tempId,
      threadId,
      senderId: viewerId,
      content,
      isRead:   false,
      sentAt:   new Date().toISOString(),
      isOwn:    true,
      status:   "sending",
    };
    addOptimistic(optimistic);

    const fd = new FormData();
    fd.set("threadId", threadId);
    fd.set("content", content);
    const result = await sendMessage({ success: false, error: "" }, fd) as SendMessageResult;

    if (!result.success || !result.message) {
      failOptimistic(tempId);
      throw new Error(result.error || "Send failed.");
    }

    confirmOptimistic(tempId, result.message);
  }, [threadId, viewerId, addOptimistic, confirmOptimistic, failOptimistic]);

  const showIcebreakers = messages.length === 0 && matchIsActive && !icebreakerUsed;

  return (
    <div className="flex h-[calc(100svh-3.5rem)] flex-col bg-[var(--bg-page)] wood-texture-bg">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex h-14 items-center gap-3 border-b border-[var(--border)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm px-4 shrink-0">
        <Link
          href="/messages"
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Back to messages"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        {otherProfile && (
          <Link
            href={`/profile/${otherProfile.id}`}
            className="flex items-center gap-2.5 flex-1 min-w-0 hover:opacity-80 transition-opacity"
          >
            <Avatar
              src={otherProfile.primaryPhotoUrl}
              name={otherProfile.displayName}
              size="sm"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {otherProfile.displayName}
              </p>
              {!matchIsActive && (
                <p className="text-xs text-[var(--color-warning)]">
                  Match ended
                </p>
              )}
            </div>
          </Link>
        )}

        {/* Connection status */}
        <div
          className={cn(
            "flex items-center gap-1 text-[10px] shrink-0 transition-opacity",
            connected ? "opacity-50" : "opacity-100",
          )}
          title={connected ? "Connected" : "Reconnecting…"}
          aria-live="polite"
          aria-label={connected ? "Connected to realtime" : "Reconnecting to realtime"}
        >
          {connected
            ? <Wifi className="h-3 w-3 text-[var(--color-success)]" aria-hidden="true" />
            : <WifiOff className="h-3 w-3 text-[var(--color-warning)] animate-pulse-soft" aria-hidden="true" />
          }
        </div>
      </div>

      {/* ── Message list ─────────────────────────────────────────────── */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1"
        role="log"
        aria-label="Conversation"
        aria-live="polite"
      >
        {/* Load-more sentinel */}
        {hasMore && (
          <div ref={topSentinelRef} className="flex justify-center py-2">
            {loadingMore ? (
              <Spinner size="sm" className="text-[var(--text-muted)]" />
            ) : (
              <button
                onClick={loadOlder}
                className="text-xs text-[var(--brand)] hover:underline"
              >
                Load older messages
              </button>
            )}
          </div>
        )}

        {messages.length === 0 && !showIcebreakers && (
          <p className="text-center text-sm text-[var(--text-muted)] my-8">
            No messages yet. Say something! 👋
          </p>
        )}

        {/* Messages */}
        {messages.map((msg, idx) => {
          const prev = messages[idx - 1];
          const showTimestamp =
            !prev ||
            new Date(msg.sentAt).getTime() - new Date(prev.sentAt).getTime() > 5 * 60 * 1000;

          return (
            <React.Fragment key={msg.id}>
              {showTimestamp && (
                <p className="text-center text-[10px] text-[var(--text-muted)] my-2">
                  {formatRelativeTime(msg.sentAt)}
                </p>
              )}
              <MessageBubble
                msg={msg}
                otherUserId={otherProfile?.id ?? ""}
                otherUserName={otherProfile?.displayName ?? "user"}
              />
            </React.Fragment>
          );
        })}

        <div ref={bottomRef} aria-hidden="true" />
      </div>

      {/* ── Icebreakers ──────────────────────────────────────────────── */}
      {showIcebreakers && (
        <div className="px-4 pb-2">
          <Icebreakers
            onSelect={(text) => {
              setIcebreaker(text);
              setIcebreakerUsed(true);
            }}
          />
        </div>
      )}

      {/* ── Input ────────────────────────────────────────────────────── */}
      <div className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 pb-4 pt-3 shrink-0">
        <ChatInput
          onSend={handleSend}
          disabled={!matchIsActive}
          disabledReason={
            !matchIsActive ? "This match has ended. Messaging is no longer available." : undefined
          }
          defaultValue={icebreaker}
          onDefaultValueUsed={() => setIcebreaker("")}
        />
      </div>
    </div>
  );
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  msg, otherUserId, otherUserName,
}: {
  msg: MessageRow;
  otherUserId: string;
  otherUserName: string;
}) {
  return (
    <div
      className={cn(
        "flex max-w-[75%] group",
        msg.isOwn ? "ml-auto flex-row-reverse" : "mr-auto",
      )}
    >
      <div
        className={cn(
          "rounded-[var(--radius-2xl)] px-4 py-2.5 text-sm leading-relaxed",
          msg.isOwn
            ? cn(
                "rounded-br-[var(--radius-sm)]",
                msg.status === "failed"
                  ? "bg-[var(--color-error-muted)] border border-[rgba(248,113,113,0.3)] text-[var(--color-error)]"
                  : msg.status === "sending"
                    ? "bg-[var(--brand)]/70 text-[var(--color-ivory-100)]"
                    : "bg-[var(--brand)] text-[var(--color-ivory-100)] shadow-[var(--shadow-sm)]",
              )
            : "rounded-bl-[var(--radius-sm)] bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)]",
        )}
        aria-label={msg.isOwn ? "You" : "Them"}
      >
        <p className="break-words whitespace-pre-wrap">{msg.content}</p>
        <div className={cn(
          "flex items-center gap-1 mt-1",
          msg.isOwn ? "justify-end" : "justify-start",
        )}>
          <span className={cn(
            "text-[9px]",
            msg.isOwn ? "text-white/60" : "text-[var(--text-muted)]",
          )}>
            {msg.status === "sending" ? "Sending…" :
             msg.status === "failed" ? "Failed — tap to retry" :
             new Date(msg.sentAt).toLocaleTimeString("en-NG", {
               hour: "2-digit",
               minute: "2-digit",
             })}
          </span>
          {msg.isOwn && msg.status === "sent" && (
            <span
              className="text-[9px] text-white/60"
              aria-label={msg.isRead ? "Read" : "Delivered"}
            >
              {msg.isRead ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>

      {/* Report button on the other user's messages */}
      {!msg.isOwn && msg.status === "sent" && otherUserId && (
        <div className="self-center opacity-0 group-hover:opacity-100 transition-opacity ml-1">
          <ReportDialog
            reportedId={otherUserId}
            reportedName={otherUserName}
            targetType="message"
            targetRef={msg.id}
            contentSnapshot={msg.content}
            triggerVariant="ghost"
            triggerLabel=""
            triggerSize="sm"
            className="!px-1.5"
          />
        </div>
      )}
    </div>
  );
}
