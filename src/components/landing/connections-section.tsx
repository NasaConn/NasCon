import Link from "next/link";
import { Heart, Users, BookOpen, Compass, ArrowRight } from "lucide-react";

const CATEGORIES = [
  {
    icon: Heart,
    value: "romantic",
    label: "Romantic",
    colour: "text-[var(--brand)]",
    bg: "bg-[var(--brand-muted)]",
    border: "border-[var(--border-brand)]",
    headline: "Find someone meaningful",
    description:
      "Build a genuine romantic connection with a fellow student who shares your campus, your values, and your season of life. No swiping through strangers from across the country.",
    cta: "Find a match",
  },
  {
    icon: Users,
    value: "friendship",
    label: "Friendship",
    colour: "text-[var(--accent)]",
    bg: "bg-[var(--accent-muted)]",
    border: "border-[rgba(139,92,246,0.3)]",
    headline: "Build your campus crew",
    description:
      "Starting a new level, transferring institutions, or simply want to expand your circle? Find people who share your interests and are open to building real friendships.",
    cta: "Find friends",
  },
  {
    icon: BookOpen,
    value: "study",
    label: "Study Partner",
    colour: "text-[var(--color-info)]",
    bg: "bg-[var(--color-info-muted)]",
    border: "border-[rgba(96,165,250,0.2)]",
    headline: "Study smarter together",
    description:
      "Connect with students in your department or course who want to form study groups, share notes, prep for exams, or tackle that group assignment that nobody can figure out alone.",
    cta: "Find a study partner",
  },
  {
    icon: Compass,
    value: "open",
    label: "Open to Anything",
    colour: "text-[var(--color-success)]",
    bg: "bg-[var(--color-success-muted)]",
    border: "border-[rgba(74,222,128,0.2)]",
    headline: "No labels, just people",
    description:
      "Not sure what you're looking for? Set your intent to open and let conversations lead wherever they naturally go. Some of the best connections start without a category.",
    cta: "Explore connections",
  },
] as const;

export function ConnectionsSection() {
  return (
    <section
      id="connections"
      className="px-4 py-20 sm:px-6"
      aria-labelledby="connections-heading"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Connection types
          </p>
          <h2
            id="connections-heading"
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            Every kind of connection,{" "}
            <span className="text-[var(--brand)]">on your terms</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
            Choose what you are open to. You can update your preference at any time, and
            your profile only appears to people looking for the same kind of connection.
          </p>
        </div>

        {/* Category cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <article
                key={cat.value}
                className={`group flex flex-col gap-5 rounded-[var(--radius-2xl)] border ${cat.border} bg-[var(--bg-card)] p-6 transition-all duration-200 hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-[var(--radius-xl)] ${cat.bg}`}
                  aria-hidden="true"
                >
                  <Icon className={`h-6 w-6 ${cat.colour}`} />
                </div>
                <div className="flex flex-col gap-2 flex-1">
                  <span
                    className={`text-xs font-semibold uppercase tracking-widest ${cat.colour}`}
                  >
                    {cat.label}
                  </span>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {cat.headline}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                    {cat.description}
                  </p>
                </div>
                <Link
                  href="/sign-up"
                  className={`inline-flex items-center gap-1.5 text-sm font-medium ${cat.colour} hover:underline focus-visible:outline-2 focus-visible:rounded-sm`}
                >
                  {cat.cta}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
