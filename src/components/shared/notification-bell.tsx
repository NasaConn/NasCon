"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import {
  getNotifications,
  markAllNotificationsRead,
  type NotificationItem,
} from "@/actions/match";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { formatRelativeTime } from "@/lib/utils/formatters";

function notifLabel(n: NotificationItem): { title: string; href: string } {
  const payload = n.payload;
  switch (n.type) {
    case "match":
      return {
        title: "You have a new match! 🎉",
        href: `/matches/${payload["matchId"] as string}`,
      };
    case "message":
      return {
        title: "You have a new message",
        href: `/messages/${payload["threadId"] as string ?? ""}`,
      };
    case "like":
      return { title: "Someone liked your profile", href: "/matches/likes" };
    default:
      return { title: "New notification", href: "/matches" };
  }
}

export function NotificationBell({
  initialCount,
}: {
  initialCount: number;
}) {
  const [count, setCount] = useState(initialCount);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();

  // Load notifications when dropdown opens
  useEffect(() => {
    if (!open) return;
    startTransition(async () => {
      const data = await getNotifications();
      setItems(data);
      setCount(data.filter((n) => !n.isRead).length);
    });
  }, [open]);

  const handleMarkRead = () => {
    startTransition(async () => {
      await markAllNotificationsRead();
      setCount(0);
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    });
  };

  return (
    <Dropdown open={open} onOpenChange={setOpen}>
      <DropdownTrigger asChild>
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
          aria-label={`Notifications${count > 0 ? ` (${count} unread)` : ""}`}
        >
          <Bell className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand)] text-[9px] font-bold text-white">
              {count > 9 ? "9+" : count}
            </span>
          )}
        </button>
      </DropdownTrigger>

      <DropdownContent align="end" className="w-80">
        <div className="flex items-center justify-between px-3 py-2">
          <DropdownLabel className="p-0 text-xs">Notifications</DropdownLabel>
          {count > 0 && (
            <button
              onClick={handleMarkRead}
              className="text-[10px] text-[var(--brand)] hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>

        <DropdownSeparator />

        {items.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
            No notifications yet
          </div>
        ) : (
          items.slice(0, 8).map((n) => {
            const { title, href } = notifLabel(n);
            return (
              <DropdownItem key={n.id} asChild>
                <Link
                  href={href}
                  className={`flex flex-col gap-0.5 py-2.5 ${!n.isRead ? "bg-[var(--brand-muted)]" : ""}`}
                  onClick={() => setOpen(false)}
                >
                  <span className={`text-sm ${!n.isRead ? "font-medium text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}`}>
                    {title}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </Link>
              </DropdownItem>
            );
          })
        )}

        {items.length > 0 && (
          <>
            <DropdownSeparator />
            <DropdownItem asChild>
              <Link
                href="/matches"
                className="text-xs text-center text-[var(--text-muted)] justify-center"
                onClick={() => setOpen(false)}
              >
                View all matches
              </Link>
            </DropdownItem>
          </>
        )}
      </DropdownContent>
    </Dropdown>
  );
}
