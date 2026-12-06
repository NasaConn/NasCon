import { MapPin, Building2, TrendingUp } from "lucide-react";
import { siteConfig } from "@/lib/config";

const FACTS = [
  {
    icon: MapPin,
    label: "Nasarawa State",
    detail: "Exclusively serving tertiary institutions in Nasarawa State, north-central Nigeria.",
  },
  {
    icon: Building2,
    label: "Launch institution",
    detail: `${siteConfig.defaultInstitution.name} (${siteConfig.defaultInstitution.shortName}), ${siteConfig.defaultInstitution.city} is the first institution on the platform.`,
  },
  {
    icon: TrendingUp,
    label: "Growing network",
    detail: "More institutions across Nasarawa State will be added as the platform grows. Your institution may be next.",
  },
] as const;

export function CommunitySection() {
  return (
    <section
      id="community"
      className="px-4 py-20 sm:px-6"
      aria-labelledby="community-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--border)] bg-[var(--bg-card)]">
          <div className="grid lg:grid-cols-2">
            {/* Left — text content */}
            <div className="flex flex-col justify-center gap-6 p-8 sm:p-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
                Our community
              </p>
              <h2
                id="community-heading"
                className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
              >
                Made for{" "}
                <span className="text-[var(--brand)]">Nasarawa</span>{" "}
                students
              </h2>
              <p className="text-base leading-relaxed text-[var(--text-muted)]">
                NasCon was designed from the ground up for the student experience in
                Nasarawa State. We understand the culture, the institutions, and what
                genuine campus connection looks like here — not in Lagos, not in
                Abuja, but right here.
              </p>
              <p className="text-base leading-relaxed text-[var(--text-muted)]">
                The platform launches at{" "}
                <strong className="text-[var(--text-primary)]">
                  {siteConfig.defaultInstitution.name}
                </strong>{" "}
                in {siteConfig.defaultInstitution.city}. Students from other Nasarawa
                State tertiary institutions will gain access as the platform expands.
              </p>

              {/* Fact list */}
              <ul className="flex flex-col gap-4" role="list">
                {FACTS.map((fact) => {
                  const Icon = fact.icon;
                  return (
                    <li key={fact.label} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-muted)]">
                        <Icon className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          {fact.label}
                        </p>
                        <p className="text-sm text-[var(--text-muted)]">{fact.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right — decorative map/visual placeholder */}
            <div
              className="relative hidden min-h-[320px] overflow-hidden border-l border-[var(--border)] lg:block"
              aria-hidden="true"
            >
              {/* Background fill */}
              <div className="absolute inset-0 bg-[var(--bg-elevated)]" />

              {/* Decorative dot-grid representing a region/map */}
              <div className="absolute inset-0 flex items-center justify-center p-10">
                <div className="relative h-full w-full max-h-72 max-w-xs">
                  {/* Concentric rings */}
                  {[80, 60, 40, 20].map((size) => (
                    <div
                      key={size}
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--border)]"
                      style={{ width: `${size}%`, height: `${size}%`, opacity: 0.4 + (100 - size) * 0.004 }}
                    />
                  ))}
                  {/* Centre pulse */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="h-4 w-4 rounded-full bg-[var(--brand)] shadow-[var(--shadow-glow-coral)]" />
                    <div className="absolute inset-0 h-4 w-4 rounded-full bg-[var(--brand)] animate-pulse-soft opacity-50" />
                  </div>
                  {/* Label */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
                    <p className="text-xs font-semibold text-[var(--text-muted)]">
                      {siteConfig.defaultInstitution.city}, Nasarawa State
                    </p>
                  </div>
                  {/* Satellite dots */}
                  {SATELLITE_DOTS.map((dot, i) => (
                    <div
                      key={i}
                      className="absolute h-2 w-2 rounded-full bg-[var(--accent)] opacity-30"
                      style={{ left: dot.x, top: dot.y }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const SATELLITE_DOTS = [
  { x: "20%", y: "25%" },
  { x: "70%", y: "15%" },
  { x: "80%", y: "60%" },
  { x: "15%", y: "70%" },
  { x: "60%", y: "80%" },
  { x: "40%", y: "10%" },
  { x: "85%", y: "35%" },
];
