import Link from "next/link";
import { UserPlus, ScanFace, Sparkles, MessageCircle } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create your account",
    description:
      "Sign up with your email address. You must be a registered student at a participating institution. Provide your basic details: name, age, department, and academic level.",
  },
  {
    step: "02",
    icon: ScanFace,
    title: "Complete face verification",
    description:
      "Complete a short liveness check through your phone camera. This confirms you are a real person — not a bot or a fake account. No ID documents are required. No biometric data is stored on our servers.",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Set your preferences",
    description:
      "Tell us what kind of connection you are looking for, add your interests, and choose your privacy settings. Your profile is only shown to other verified students at your institution.",
  },
  {
    step: "04",
    icon: MessageCircle,
    title: "Connect and chat",
    description:
      "Browse profiles, express interest, and when two people like each other, you are matched and a private chat opens. All messaging stays within the platform.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-20 sm:px-6"
      aria-labelledby="how-heading"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            How it works
          </p>
          <h2
            id="how-heading"
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            From sign-up to{" "}
            <span className="text-[var(--brand)]">first conversation</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
            Four straightforward steps. The whole process takes under ten minutes.
          </p>
        </div>

        {/* Steps grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isLast = idx === STEPS.length - 1;
            return (
              <div key={step.step} className="relative flex flex-col gap-4">
                {/* Connector line (desktop only) */}
                {!isLast && (
                  <div
                    className="absolute left-[calc(100%+12px)] top-6 hidden h-px w-6 bg-[var(--border)] lg:block"
                    aria-hidden="true"
                  />
                )}

                {/* Step number + icon */}
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-xl)] border border-[var(--border-brand)] bg-[var(--brand-muted)]">
                    <Icon className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
                  </div>
                  <span className="text-3xl font-black text-[var(--border-strong)] select-none" aria-hidden="true">
                    {step.step}
                  </span>
                </div>

                {/* Text */}
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-14 text-center">
          <Link
            href="/sign-up"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--brand)] px-8 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--brand-hover)] hover:shadow-[var(--shadow-glow-coral)] focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
          >
            Get started now
          </Link>
        </div>
      </div>
    </section>
  );
}
