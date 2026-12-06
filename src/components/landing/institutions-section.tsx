import { Building2, MapPin, Clock } from "lucide-react";
import { siteConfig } from "@/lib/config";

/* Only confirmed, real institution shown — no fabricated partnerships */
const LIVE_INSTITUTIONS = [
  {
    name: siteConfig.defaultInstitution.name,
    shortName: siteConfig.defaultInstitution.shortName,
    city: siteConfig.defaultInstitution.city,
    state: siteConfig.defaultInstitution.state,
    type: "Polytechnic",
    status: "live" as const,
  },
] as const;

/* Coming-soon slots — deliberately anonymised, no fake institution names */
const COMING_SOON_COUNT = 3;

export function InstitutionsSection() {
  return (
    <section
      id="institutions"
      className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-20 sm:px-6"
      aria-labelledby="institutions-heading"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Participating institutions
          </p>
          <h2
            id="institutions-heading"
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            Starting in Lafia,{" "}
            <span className="text-[var(--brand)]">expanding statewide</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
            NasCon launches at one institution and grows institution by institution
            across Nasarawa State. Each institution is onboarded carefully to
            ensure a quality, safe experience for its student community.
          </p>
        </div>

        {/* Grid — live institution + coming soon placeholders */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Live institution */}
          {LIVE_INSTITUTIONS.map((inst) => (
            <div
              key={inst.shortName}
              className="relative flex flex-col gap-4 rounded-[var(--radius-2xl)] border border-[var(--border-brand)] bg-[var(--bg-card)] p-6"
            >
              {/* Live badge */}
              <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-success-muted)] border border-[rgba(74,222,128,0.2)] px-2.5 py-1 text-[10px] font-semibold text-[var(--color-success)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)] animate-pulse-soft" aria-hidden="true" />
                Live
              </div>

              {/* Logo placeholder */}
              <div
                className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--brand-muted)] border border-[var(--border-brand)]"
                aria-hidden="true"
              >
                <Building2 className="h-7 w-7 text-[var(--brand)]" />
              </div>

              {/* Info */}
              <div>
                <p className="text-xs font-bold text-[var(--brand)] mb-1">
                  {inst.shortName}
                </p>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                  {inst.name}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {inst.city}, {inst.state}
                  </span>
                  <span>{inst.type}</span>
                </div>
              </div>
            </div>
          ))}

          {/* Coming soon placeholders */}
          {Array.from({ length: COMING_SOON_COUNT }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-[var(--radius-2xl)] border border-dashed border-[var(--border)] bg-[var(--bg-card)]/50 p-6"
            >
              {/* Logo placeholder */}
              <div
                className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--bg-elevated)] border border-[var(--border)]"
                aria-hidden="true"
              >
                <Building2 className="h-7 w-7 text-[var(--text-muted)] opacity-30" />
              </div>

              <div>
                <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Coming soon
                </div>
                <p className="mt-2 text-sm text-[var(--text-muted)] opacity-50">
                  Next Nasarawa State institution
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="mt-8 text-center text-xs text-[var(--text-muted)]">
          Is your institution not listed?{" "}
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="text-[var(--brand)] hover:underline"
          >
            Contact us
          </a>{" "}
          to find out when your institution will be added.
        </p>
      </div>
    </section>
  );
}
