"use client";

import React, { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Mail, Bell } from "lucide-react";
import { saveNotificationSettings } from "@/actions/settings";
import type { MySettings } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

// ─── Toggle row (module-level component) ─────────────────────────────────────

function ToggleRow({
  name, checked, onChange, icon: Icon, title, desc,
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: React.ElementType;
  title: string;
  desc: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-4 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--border-strong)]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--bg-elevated)]">
        <Icon className="h-4.5 w-4.5 text-[var(--text-muted)]" aria-hidden="true" style={{ height: "1.125rem", width: "1.125rem" }} />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">{title}</p>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">{desc}</p>
      </div>
      <span className="relative inline-flex shrink-0 mt-1">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
          aria-label={title}
        />
        <span
          className={cn(
            "h-6 w-11 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--brand)]",
            checked ? "bg-[var(--brand)]" : "bg-[var(--border-strong)]",
          )}
        />
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform",
            checked && "translate-x-5",
          )}
        />
      </span>
    </label>
  );
}

// ─── Main client ─────────────────────────────────────────────────────────────

export function NotificationsClient({ initial }: { initial: MySettings }) {
  const [state, action] = useActionState(saveNotificationSettings, initialState);
  const [email, setEmail] = useState(initial.emailNotifications);
  const [push, setPush] = useState(initial.pushNotifications);

  useEffect(() => {
    if (state.success) toast.success(state.message);
    else if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={action} className="flex flex-col gap-5">
      <ToggleRow
        name="emailNotifications"
        checked={email}
        onChange={setEmail}
        icon={Mail}
        title="Email notifications"
        desc="New matches, messages, and account updates sent to your inbox."
      />
      <ToggleRow
        name="pushNotifications"
        checked={push}
        onChange={setPush}
        icon={Bell}
        title="Push notifications"
        desc="Real-time alerts on your device for new matches and messages."
      />

      {state.error && (
        <p role="alert" className="text-sm text-[var(--color-error)]">{state.error}</p>
      )}

      <Button type="submit" size="lg" className="w-full">
        Save notification settings
      </Button>
    </form>
  );
}
