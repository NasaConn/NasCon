import Link from "next/link";
import { ArrowRight, ShieldCheck, Users, GraduationCap } from "lucide-react";
import { siteConfig } from "@/lib/config";

const TRUST_SIGNALS = [
  { icon: ShieldCheck, label: "Face-verified profiles" },
  { icon: Users,       label: "Adults 18+ only" },
  { icon: GraduationCap, label: "Tertiary students only" },
] as const;

export function HeroSection() {
  return (
    <section
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-20 text-center sm:px-6"
      aria-labelledby="hero-heading"
    >
      {/* ── Background decoration ───────────────────────────────────────── */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Radial glow — coral */}
        <div className="absolute -top-32 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[var(--brand)] opacity-[0.07] blur-[120px]" />
        {/* Radial glow — violet offset */}
        <div className="absolute top-1/3 -right-40 h-[400px] w-[400px] rounded-full bg-[var(--accent)] opacity-[0.06] blur-[100px]" />
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-graphite-200) 1px, transparent 1px), linear-gradient(90deg, var(--color-graphite-200) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* ── Live badge ─────────────────────────────────────────────────── */}
      <div className="animate-fade-down relative mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--border-brand)] bg-[var(--brand-muted)] px-4 py-1.5 text-xs font-medium text-[var(--brand)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)] animate-pulse-soft" aria-hidden="true" />
        Now live at {siteConfig.defaultInstitution.shortName}, {siteConfig.defaultInstitution.city}
      </div>

      {/* ── Headline ───────────────────────────────────────────────────── */}
      <h1
        id="hero-heading"
        className="animate-fade-up relative max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
        style={{ animationDelay: "60ms" }}
      >
        Real connections for{" "}
        <span className="text-[var(--brand)]">real campus</span>{" "}
        life
      </h1>

      {/* ── Sub-copy ───────────────────────────────────────────────────── */}
      <p
        className="animate-fade-up relative mt-6 max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg"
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
          className="group inline-flex h-12 items-center gap-2 rounded-full bg-[var(--brand)] px-8 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--brand-hover)] hover:shadow-[var(--shadow-glow-coral)] focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
        >
          Create free account
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link
          href="/sign-in"
          className="inline-flex h-12 items-center rounded-full border border-[var(--border-strong)] px-8 text-sm font-medium text-[var(--text-secondary)] transition-all hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]"
        >
          Sign in to your account
        </Link>
      </div>

      {/* ── Trust signals ──────────────────────────────────────────────── */}
      <div
        className="animate-fade-up relative mt-10 flex flex-wrap items-center justify-center gap-5"
        style={{ animationDelay: "240ms" }}
      >
        {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]"
          >
            <Icon className="h-3.5 w-3.5 text-[var(--color-success)] shrink-0" aria-hidden="true" />
            {label}
          </div>
        ))}
      </div>

      {/* ── Abstract visual — avatar mosaic placeholder ─────────────────── */}
      <div
        className="animate-fade-up relative mt-16 grid grid-cols-5 gap-2 opacity-40 sm:grid-cols-7"
        style={{ animationDelay: "300ms" }}
        aria-hidden="true"
      >
        {AVATAR_COLOURS.map((bg, i) => (
          <div
            key={i}
            className="h-10 w-10 rounded-full border border-[var(--border)]"
            style={{ backgroundColor: bg, opacity: 0.3 + (i % 3) * 0.2 }}
          />
        ))}
      </div>
    </section>
  );
}

/* Decorative avatar colours — no real user data */
const AVATAR_COLOURS = [
  "#7c3aed", "#db2777", "#0891b2", "#059669", "#d97706",
  "#dc2626", "#4f46e5", "#0284c7", "#16a34a", "#b45309",
  "#9333ea", "#e11d48", "#0369a1", "#15803d", "#ca8a04",
  "#7c3aed", "#db2777", "#0891b2", "#059669", "#d97706",
  "#dc2626",
];
