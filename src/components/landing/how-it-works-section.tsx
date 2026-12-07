import Link from "next/link";
import { UserPlus, Sparkles, Heart, MessageCircle } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create your account",
    description:
      "Sign up with your email address. You must be a registered student at a participating institution in Nasarawa State. Provide your basic details: name, age, department, and academic level.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Build your profile",
    description:
      "Tell us what kind of connection you are looking for, add your interests, upload your photos, and choose your privacy settings. Your profile is only shown to other students at your institution.",
  },
  {
    step: "03",
    icon: Heart,
    title: "Discover people",
    description:
      "Browse verified student profiles at your institution. Use filters to find people who match your preferences, connection type, department, and interests.",
  },
  {
    step: "04",
    icon: MessageCircle,
    title: "Match and chat",
    description:
      "When two people like each other, you are matched and a private chat opens automatically. All messaging stays within the platform.",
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
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            How it works
          </p>
          <h2
            id="how-heading"
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl display-heading"
          >
            From sign-up to{" "}
            <span className="text-[var(--brand)]">first conversation</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--color-ivory-200)]">
            Four straightforward steps. The whole process takes under ten minutes.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isLast = idx === STEPS.length - 1;
            return (
              <div key={step.step} className="relative flex flex-col gap-4">
                {!isLast && (
                  <div
                    className="absolute left-[calc(100%+12px)] top-6 hidden h-px w-6 bg-[var(--border)] lg:block"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-xl)] border border-[var(--border-brand)] bg-[var(--brand-muted)]">
                    <Icon className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
                  </div>
                  <span className="text-3xl font-black text-[var(--border-strong)] select-none" aria-hidden="true">
                    {step.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ivory-300)]">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/sign-up"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--brand)] px-8 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--brand-hover)] hover:shadow-[var(--shadow-glow-caramel)] focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
          >
            Get started now
          </Link>
        </div>
      </div>
    </section>
  );
}
