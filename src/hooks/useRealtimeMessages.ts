"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { MessageRow } from "@/actions/message";

interface UseRealtimeMessagesOptions {
  threadId: string;
  initialMessages: MessageRow[];
  viewerId: string;
  onNewMessage?: (msg: MessageRow) => void;
}

interface UseRealtimeMessagesReturn {
  messages: MessageRow[];
  /** Append an optimistic message immediately (before server confirms) */
  addOptimistic: (msg: MessageRow) => void;
  /** Replace an optimistic message with the confirmed server version */
  confirmOptimistic: (tempId: string, confirmed: MessageRow) => void;
  /** Mark an optimistic message as failed */
  failOptimistic: (tempId: string) => void;
  /** Whether the Realtime channel is connected */
  connected: boolean;
}

/**
 * Subscribes to real-time message inserts for a given thread via
 * Supabase Postgres Changes. Manages optimistic message state.
 *
 * Security: RLS on the `messages` table ensures the subscription
 * only receives rows the authenticated user is entitled to see.
 */
export function useRealtimeMessages({
  threadId,
  initialMessages,
  viewerId,
  onNewMessage,
}: UseRealtimeMessagesOptions): UseRealtimeMessagesReturn {
  const [messages, setMessages] = useState<MessageRow[]>(initialMessages);
  const [connected, setConnected] = useState(false);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>["channel"]> | null>(null);
  // Track IDs we have already received to prevent duplicate inserts
  const seenIds = useRef(new Set(initialMessages.map((m) => m.id)));

  // Keep messages in sync when the initial set changes (page refresh / navigation)
  useEffect(() => {
    const t = setTimeout(() => {
      setMessages(initialMessages);
      seenIds.current = new Set(initialMessages.map((m) => m.id));
    }, 0);
    return () => clearTimeout(t);
  }, [initialMessages]);

  useEffect(() => {
    if (!threadId) return;

    const supabase = createClient();

    const channel = supabase
      .channel(`thread:${threadId}`, {
        config: { broadcast: { self: false } },
      })
      .on(
        "postgres_changes",
        {
          event:  "INSERT",
          schema: "public",
          table:  "messages",
          filter: `thread_id=eq.${threadId}`,
        },
        (payload) => {
          const raw = payload.new as {
            id: string;
            thread_id: string;
            sender_id: string;
            content: string;
            is_read: boolean;
            sent_at: string;
          };

          // Skip if we already have this message (sent by us optimistically)
          if (seenIds.current.has(raw.id)) return;
          seenIds.current.add(raw.id);

          const incoming: MessageRow = {
            id:       raw.id,
            threadId: raw.thread_id,
            senderId: raw.sender_id,
            content:  raw.content,
            isRead:   raw.is_read,
            sentAt:   raw.sent_at,
            isOwn:    raw.sender_id === viewerId,
            status:   "sent",
          };

          setMessages((prev) => [...prev, incoming]);
          onNewMessage?.(incoming);
        },
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    channelRef.current = channel;

    return () => {
      void supabase.removeChannel(channel);
      channelRef.current = null;
      setConnected(false);
    };
  }, [threadId, viewerId, onNewMessage]);

  const addOptimistic = useCallback((msg: MessageRow) => {
    seenIds.current.add(msg.id);
    setMessages((prev) => [...prev, msg]);
  }, []);

  const confirmOptimistic = useCallback((tempId: string, confirmed: MessageRow) => {
    // Remove temp ID, add real ID
    seenIds.current.delete(tempId);
    seenIds.current.add(confirmed.id);
    setMessages((prev) =>
      prev.map((m) => (m.id === tempId ? { ...confirmed, status: "sent" } : m)),
    );
  }, []);

  const failOptimistic = useCallback((tempId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === tempId ? { ...m, status: "failed" } : m)),
    );
  }, []);

  return { messages, addOptimistic, confirmOptimistic, failOptimistic, connected };
}
