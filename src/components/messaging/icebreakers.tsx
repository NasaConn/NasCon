"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const ICEBREAKERS = [
  "What's one thing that made you smile this week? 😊",
  "If you could visit anywhere on campus you've never been, where would it be?",
  "What's your go-to study spot on campus?",
  "What's the last thing you watched that you genuinely enjoyed?",
  "Are you more of a morning person or a night owl during exam season?",
  "What's one skill you wish you had time to learn?",
  "Best food near campus — what's your pick?",
  "What's your biggest campus achievement so far?",
  "Coffee, tea, or malt? ☕",
  "What's a fun fact about yourself that most people don't know?",
  "If you had a free afternoon right now, what would you do?",
  "What subject do you enjoy most and why?",
] as const;

function getRandomIcebreakers(count = 3): string[] {
  const shuffled = [...ICEBREAKERS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

interface IcebreakersProps {
  onSelect: (text: string) => void;
  className?: string;
}

export function Icebreakers({ onSelect, className }: IcebreakersProps) {
  const [prompts] = useState(() => getRandomIcebreakers(3));
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Not sure how to start? Try one of these:
        </span>
        <button
          onClick={() => setVisible(false)}
          className="ml-auto text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
          aria-label="Dismiss icebreakers"
        >
          Dismiss
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {prompts.map((prompt, i) => (
          <button
            key={i}
            type="button"
            onClick={() => { onSelect(prompt); setVisible(false); }}
            className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-left text-sm text-[var(--text-secondary)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent-muted)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
