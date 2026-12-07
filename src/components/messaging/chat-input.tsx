"use client";

import React, { useRef, useState } from "react";
import { Send, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ChatInputProps {
  onSend: (content: string) => Promise<void>;
  disabled?: boolean;
  disabledReason?: string;
  defaultValue?: string;
  onDefaultValueUsed?: () => void;
}

export function ChatInput({
  onSend,
  disabled = false,
  disabledReason,
  defaultValue = "",
  onDefaultValueUsed,
}: ChatInputProps) {
  const [value, setValue] = useState(defaultValue);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Apply default value when it changes (icebreaker selection)
  const prevDefaultRef = useRef("");
  React.useEffect(() => {
    if (defaultValue && defaultValue !== prevDefaultRef.current) {
      prevDefaultRef.current = defaultValue;
      const t = setTimeout(() => {
        setValue(defaultValue);
        onDefaultValueUsed?.();
        textareaRef.current?.focus();
      }, 0);
      return () => clearTimeout(t);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValue]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const handleSend = async () => {
    const trimmed = value.trim();
    if (!trimmed || sending || disabled) return;
    setError(null);
    setSending(true);
    try {
      await onSend(trimmed);
      setValue("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[rgba(248,113,113,0.2)] bg-[var(--color-error-muted)]/40 px-3 py-2 text-xs text-[var(--color-error)]"
        >
          <span className="flex-1">{error}</span>
          <button
            onClick={() => { setError(null); void handleSend(); }}
            className="shrink-0 hover:underline flex items-center gap-1"
          >
            <RotateCw className="h-3 w-3" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {disabledReason && (
        <p className="text-xs text-[var(--text-muted)] text-center px-2">
          {disabledReason}
        </p>
      )}

      <div
        className={cn(
          "flex items-end gap-2 rounded-[var(--radius-2xl)] border bg-[var(--bg-input)] px-3 py-2 transition-colors wood-texture-card",
          disabled
            ? "opacity-50 border-[var(--border)]"
            : "border-[var(--border)] focus-within:border-[var(--border-focus)] focus-within:ring-2 focus-within:ring-[var(--brand)]/20",
        )}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => { setValue(e.target.value); autoResize(); }}
          onKeyDown={handleKeyDown}
          disabled={disabled || sending}
          rows={1}
          placeholder={disabled ? "Messaging unavailable" : "Type a message… (Enter to send)"}
          aria-label="Message input"
          className="flex-1 resize-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] outline-none disabled:cursor-not-allowed"
          style={{ minHeight: "24px", maxHeight: "160px" }}
        />

        <button
          onClick={() => void handleSend()}
          disabled={!value.trim() || sending || disabled}
          aria-label="Send message"
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all",
            value.trim() && !sending && !disabled
              ? "bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] shadow-[var(--shadow-sm)]"
              : "text-[var(--text-muted)] opacity-40 cursor-not-allowed",
          )}
        >
          {sending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      <p className="text-[10px] text-[var(--text-muted)] text-right pr-1">
        {value.length}/2000 · Shift+Enter for new line
      </p>
    </div>
  );
}
