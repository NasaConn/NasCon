import type { Metadata } from "next";
import { Sparkles, Check } from "lucide-react";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Subscription" };

const FREE_FEATURES = [
  "Discover and browse all verified students",
  "20 likes per day",
  "Unlimited matches",
  "Unlimited messaging with your matches",
  "All privacy and safety controls",
];

export default function SubscriptionPage() {
  return (
    <Container size="narrow" className="py-6">
      <PageHeader
        title="Subscription"
        description="Your current plan."
      />

      {/* Current plan */}
      <Card className="p-6 border-[var(--border-brand)]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--brand-muted)]">
              <Sparkles className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                NasCon Free
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Your current plan
              </p>
            </div>
          </div>
          <Badge variant="success" size="sm" dot>Active</Badge>
        </div>

        <div className="rounded-[var(--radius-lg)] bg-[var(--bg-input)] border border-[var(--border)] p-4 mb-4">
          <p className="text-2xl font-bold text-[var(--text-primary)]">
            ₦0
            <span className="text-sm font-normal text-[var(--text-muted)]">
              {" "}— free forever
            </span>
          </p>
        </div>

        <ul className="flex flex-col gap-2.5 mb-5" role="list">
          {FREE_FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      </Card>
    </Container>
  );
}
