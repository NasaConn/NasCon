import { Sparkles, MapPin, Lock } from "lucide-react";

const PILLARS = [
  {
    icon: Sparkles,
    colour: "text-[var(--brand)]",
    bg: "bg-[var(--brand-muted)]",
    title: "Built for campus, not the internet",
    body:
      "NasCon is not a general-purpose dating app. Every feature, every flow, and every safety policy is designed around the reality of tertiary student life in Nasarawa State.",
  },
  {
    icon: MapPin,
    colour: "text-[var(--accent)]",
    bg: "bg-[var(--accent-muted)]",
    title: "Rooted in your community",
    body:
      "Your matches come from your own institution. You share the same campus, the same timetables, and the same experience — connections here feel natural because they are.",
  },
  {
    icon: Lock,
    colour: "text-[var(--color-success)]",
    bg: "bg-[var(--color-success-muted)]",
    title: "Safety without compromise",
    body:
      "Face liveness verification, institution-only access, and member-controlled privacy settings mean you decide who sees you and how you appear on the platform.",
  },
] as const;

export function IntroSection() {
  return (
    <section
      id="about"
      className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-20 sm:px-6"
      aria-labelledby="intro-heading"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            What is NasCon?
          </p>
          <h2
            id="intro-heading"
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            A social platform that understands{" "}
            <span className="text-[var(--brand)]">your world</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
            Most social and dating platforms are built for the entire internet. NasCon
            is built for one thing: helping students at Nasarawa State tertiary
            institutions make meaningful connections with people they may already walk
            past every day.
          </p>
        </div>

        {/* Pillar cards */}
        <div className="grid gap-6 sm:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col gap-4 rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-card)] p-6 wood-texture-card card-hover"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-[var(--radius-xl)] ${pillar.bg}`}
                  aria-hidden="true"
                >
                  <Icon className={`h-5 w-5 ${pillar.colour}`} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                    {pillar.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
