import Link from "next/link";
import { ArrowRight, Users, GraduationCap } from "lucide-react";

const TRUST_SIGNALS = [
  { icon: Users,         label: "Adults 18+ only" },
  { icon: GraduationCap, label: "Tertiary students only" },
] as const;

export function HeroSection() {
  return (
    <section
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-20 text-center sm:px-6 wood-texture-bg"
      aria-labelledby="hero-heading"
    >
      {/* ── Background glows ──────────────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[var(--brand)] opacity-[0.09] blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-[400px] w-[400px] rounded-full bg-[var(--accent)] opacity-[0.07] blur-[100px]" />
      </div>

      {/* ── Live badge ─────────────────────────────────────────────────── */}
      <div className="animate-fade-down relative mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--border-brand)] bg-[var(--brand-muted)] px-4 py-1.5 text-xs font-medium text-[var(--brand)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)] animate-pulse-soft" aria-hidden="true" />
        Live at Nasarawa
      </div>

      {/* ── Headline ───────────────────────────────────────────────────── */}
      <h1
        id="hero-heading"
        className="animate-fade-up relative max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--color-ivory-100)] sm:text-5xl lg:text-6xl display-heading"
        style={{ animationDelay: "60ms" }}
      >
        Real connections for{" "}
        <span className="text-[var(--brand)]">real campus</span>{" "}
        life
      </h1>

      {/* ── Sub-copy ───────────────────────────────────────────────────── */}
      <p
        className="animate-fade-up relative mt-6 max-w-xl text-base leading-relaxed text-[var(--color-ivory-200)] sm:text-lg"
        style={{ animationDelay: "120ms" }}
      >
        NasCon is the social connection platform built exclusively for students at tertiary
        institutions in Nasarawa State. Find romance, friendship, study partners — or
        simply someone who gets campus life.
      </p>

      {/* ── CTAs ───────────────────────────────────────────────────────── */}
      <div
        className="animate-fade-up relative mt-9 flex flex-wrap items-center justify-center gap-3"
        style={{ animationDelay: "180ms" }}
      >
        <Link
          href="/sign-up"
          className="group inline-flex h-12 items-center gap-2 rounded-full bg-[var(--brand)] px-8 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--brand-hover)] hover:shadow-[var(--shadow-glow-caramel)] focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
        >
          Create free account
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link
          href="/sign-in"
          className="inline-flex h-12 items-center rounded-full border border-[var(--border-strong)] px-8 text-sm font-medium text-[var(--color-ivory-200)] transition-all hover:bg-[var(--bg-elevated)] hover:text-[var(--color-ivory-100)] focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]"
        >
          Sign in to your account
        </Link>
      </div>

      {/* ── Trust signals ──────────────────────────────────────────────── */}
      <div
        className="animate-fade-up relative mt-8 flex flex-wrap items-center justify-center gap-5"
        style={{ animationDelay: "240ms" }}
      >
        {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-[var(--color-ivory-300)]">
            <Icon className="h-3.5 w-3.5 text-[var(--color-success)] shrink-0" aria-hidden="true" />
            {label}
          </div>
        ))}
      </div>

      {/* ── Artistic NasCon glass-bubble wordmark ──────────────────────── */}
      <div
        className="animate-fade-up relative mt-16 w-full max-w-2xl"
        style={{ animationDelay: "300ms" }}
        aria-hidden="true"
      >
        <NasConGlassWordmark />
      </div>
    </section>
  );
}

/* ─── Glass-bubble NasCon wordmark SVG ──────────────────────────────────────── */
function NasConGlassWordmark() {
  return (
    <svg
      viewBox="0 0 700 120"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full opacity-70"
      aria-label="NasCon"
    >
      <defs>
        {/* Glass bubble gradient */}
        <radialGradient id="bubble-fill" cx="30%" cy="25%" r="70%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="60%" stopColor="rgba(196,127,42,0.08)" />
          <stop offset="100%" stopColor="rgba(196,127,42,0.03)" />
        </radialGradient>

        <radialGradient id="bubble-fill-2" cx="35%" cy="20%" r="70%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
          <stop offset="60%" stopColor="rgba(160,120,64,0.07)" />
          <stop offset="100%" stopColor="rgba(160,120,64,0.02)" />
        </radialGradient>

        {/* Rim highlight */}
        <linearGradient id="rim-top" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="30%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="70%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>

        <linearGradient id="rim-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(196,127,42,0)" />
          <stop offset="30%" stopColor="rgba(196,127,42,0.2)" />
          <stop offset="70%" stopColor="rgba(196,127,42,0.2)" />
          <stop offset="100%" stopColor="rgba(196,127,42,0)" />
        </linearGradient>

        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* ── Individual letter bubbles ─────────────────────────────────── */}
      {/* Each letter sits in its own rounded rect "bubble" */}

      {["N","a","s","C","o","n"].map((letter, i) => {
        const x = 20 + i * 112;
        const isUpper = letter === letter.toUpperCase() && letter !== letter.toLowerCase();
        const fill = i < 3 ? "url(#bubble-fill)" : "url(#bubble-fill-2)";
        const borderColor = i < 3 ? "rgba(196,127,42,0.4)" : "rgba(160,120,64,0.35)";
        const textColor = i < 3 ? "#c4a06a" : "#b08840";
        const w = 90, h = 90, r = 22;
        const cx = x + w / 2, cy = 15 + h / 2;
        return (
          <g key={letter + i}>
            {/* Bubble body */}
            <rect x={x} y={15} width={w} height={h} rx={r} ry={r} fill={fill} />
            {/* Border */}
            <rect x={x} y={15} width={w} height={h} rx={r} ry={r}
              fill="none" stroke={borderColor} strokeWidth="1" />
            {/* Top rim highlight */}
            <rect x={x + 8} y={15} width={w - 16} height={h}
              rx={r} ry={r} fill="none"
              stroke="url(#rim-top)" strokeWidth="1" />
            {/* Inner top shine */}
            <ellipse cx={cx - 10} cy={cy - 24} rx={18} ry={7}
              fill="rgba(255,255,255,0.14)" />
            {/* Letter */}
            <text
              x={cx}
              y={cy + (isUpper ? 11 : 13)}
              textAnchor="middle"
              fontFamily="'Playfair Display', Georgia, serif"
              fontWeight="600"
              fontSize={isUpper ? "52" : "48"}
              fill={textColor}
              filter="url(#glow)"
              style={{ letterSpacing: "-0.02em" }}
            >
              {letter}
            </text>
          </g>
        );
      })}

      {/* Connecting thread between bubbles */}
      {[0,1,2,3,4].map((i) => (
        <line key={i}
          x1={20 + i * 112 + 90} y1={60}
          x2={20 + (i + 1) * 112} y2={60}
          stroke="rgba(196,127,42,0.2)" strokeWidth="1" strokeDasharray="2 2"
        />
      ))}
    </svg>
  );
}
