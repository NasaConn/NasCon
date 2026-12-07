import { MapPin, Building2, Users } from "lucide-react";

const FACTS = [
  {
    icon: MapPin,
    label: "Nasarawa State",
    detail: "Exclusively serving tertiary institutions in Nasarawa State, north-central Nigeria.",
  },
  {
    icon: Building2,
    label: "6 institutions",
    detail: "IMAP, FULAFIA, NSUK, COA Lafia, COHST Lafia, and CONS Lafia are all live on the platform.",
  },
  {
    icon: Users,
    label: "Growing community",
    detail: "More Nasarawa State institutions will be added as the platform grows.",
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
        <div className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--border)] bg-[var(--bg-card)] wood-texture-card">
          <div className="grid lg:grid-cols-2">
            {/* Left — text content */}
            <div className="flex flex-col justify-center gap-6 p-8 sm:p-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
                Our community
              </p>
              <h2
                id="community-heading"
                className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl display-heading"
              >
                Made for{" "}
                <span className="text-[var(--brand)]">Nasarawa</span>{" "}
                students
              </h2>
              <p className="text-base leading-relaxed text-[var(--color-ivory-200)]">
                NasCon was designed from the ground up for the student experience in
                Nasarawa State. We understand the culture, the institutions, and what
                genuine campus connection looks like here — not in Lagos, not in
                Abuja, but right here.
              </p>
              <p className="text-base leading-relaxed text-[var(--color-ivory-200)]">
                Six institutions across Lafia and Keffi are live today, connecting
                students across polytechnics, universities, and colleges of specialisation.
              </p>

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
                        <p className="text-sm text-[var(--color-ivory-300)]">{fact.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right — Nasarawa State map */}
            <div
              className="relative hidden min-h-[320px] overflow-hidden border-l border-[var(--border)] lg:flex items-center justify-center bg-[var(--bg-elevated)]"
              aria-label="Map of Nasarawa State showing institution locations"
            >
              <NasarawaMap />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── SVG map of Nasarawa State ───────────────────────────────────────────── */
function NasarawaMap() {
  return (
    <div className="relative w-full h-full flex items-center justify-center p-8">
      {/* Map SVG — stylised outline of Nasarawa State */}
      <svg
        viewBox="0 0 320 280"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-xs opacity-90"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="map-fill" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="rgba(196,127,42,0.18)" />
            <stop offset="100%" stopColor="rgba(196,127,42,0.07)" />
          </radialGradient>
          <filter id="map-glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Nasarawa State outline — approximate shape */}
        {/* Based on the actual state boundary */}
        <path
          d="
            M 60 20
            L 120 10
            L 180 15
            L 230 25
            L 270 50
            L 290 85
            L 285 120
            L 270 150
            L 260 180
            L 240 210
            L 210 235
            L 175 250
            L 140 255
            L 105 245
            L 75 225
            L 50 195
            L 35 165
            L 25 130
            L 30 90
            L 45 55
            Z
          "
          fill="url(#map-fill)"
          stroke="rgba(196,127,42,0.5)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Internal LGA divisions — simplified */}
        <path d="M 155 10 L 150 80 L 165 140 L 180 200 L 175 250"
          stroke="rgba(196,127,42,0.2)" strokeWidth="1" fill="none" />
        <path d="M 25 130 L 100 125 L 165 140 L 240 135 L 285 120"
          stroke="rgba(196,127,42,0.2)" strokeWidth="1" fill="none" />
        <path d="M 50 195 L 115 190 L 165 185 L 220 190 L 260 180"
          stroke="rgba(196,127,42,0.2)" strokeWidth="1" fill="none" />

        {/* Institution dots */}
        {INSTITUTION_DOTS.map((inst) => (
          <g key={inst.name}>
            {/* Pulse ring */}
            <circle cx={inst.x} cy={inst.y} r="10"
              fill="rgba(196,127,42,0.08)"
              className="animate-pulse-soft" />
            {/* Dot */}
            <circle cx={inst.x} cy={inst.y} r="5"
              fill="rgba(196,127,42,0.9)"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1.5"
              filter="url(#map-glow)" />
            {/* Label */}
            <text
              x={inst.x + (inst.labelRight ? 9 : -9)}
              y={inst.y + 4}
              textAnchor={inst.labelRight ? "start" : "end"}
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontSize="10"
              fill="rgba(245,240,232,0.75)"
            >
              {inst.short}
            </text>
          </g>
        ))}

        {/* State label */}
        <text x="155" y="145" textAnchor="middle"
          fontFamily="'Playfair Display', Georgia, serif"
          fontSize="11" fontWeight="600"
          fill="rgba(196,127,42,0.4)"
          letterSpacing="0.08em"
        >
          NASARAWA STATE
        </text>
      </svg>
    </div>
  );
}

const INSTITUTION_DOTS = [
  { name: "IMAP",    short: "IMAP",    x: 185, y: 148, labelRight: true },
  { name: "FULAFIA", short: "FULAFIA", x: 170, y: 165, labelRight: false },
  { name: "COA",     short: "COA",     x: 200, y: 162, labelRight: true },
  { name: "COHST",   short: "COHST",   x: 192, y: 178, labelRight: true },
  { name: "CONS",    short: "CONS",    x: 178, y: 182, labelRight: false },
  { name: "NSUK",    short: "NSUK",    x: 230, y: 100, labelRight: true },
];
