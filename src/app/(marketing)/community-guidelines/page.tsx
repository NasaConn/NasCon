import type { Metadata } from "next";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/landing/footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Heart, ShieldCheck, Ban, Flag } from "lucide-react";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description: "How we keep NasCon safe for everyone.",
};

const PILLARS = [
  {
    icon: Users,
    title: "Be real",
    rules: [
      "Use photos that are actually you",
      "Never impersonate another person",
      "One account per student",
    ],
  },
  {
    icon: Heart,
    title: "Be respectful",
    rules: [
      "No harassment, hate speech, or pressure",
      "If someone isn't interested, move on",
      "No unwanted contact after being ignored",
    ],
  },
  {
    icon: Ban,
    title: "No harmful content",
    rules: [
      "No sexual content involving anyone, ever",
      "No threats or glorification of violence",
      "No scams, fraud, or commercial spam",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Protect privacy",
    rules: [
      "Don't share screenshots of conversations outside NasCon without consent",
      "Don't share other people's personal details",
      "NasCon staff will never ask for your password or money",
    ],
  },
] as const;

const ENFORCEMENT = [
  {
    level: "Warning",
    desc: "First minor violations. You'll get a notice explaining the rule.",
  },
  {
    level: "Suspension",
    desc: "Repeated or serious violations. You can appeal within the app.",
  },
  {
    level: "Ban",
    desc: "Threats, sexual content involving minors, fraud, or impersonation. Appeals available but upheld rarely for these categories.",
  },
];

export default function GuidelinesPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-14">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Community Guidelines
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          The short version: be a decent person, and you&apos;ll never meet our
          moderation team.
        </p>

        {/* Pillars */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.title} className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-muted)]">
                    <Icon className="h-4.5 w-4.5 text-[var(--brand)]" aria-hidden="true" style={{ height: "1.125rem", width: "1.125rem" }} />
                  </div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {p.title}
                  </h2>
                </div>
                <ul className="flex flex-col gap-2" role="list">
                  {p.rules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2 text-sm text-[var(--text-muted)]">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>

        {/* Enforcement */}
        <h2 className="mt-10 mb-3 text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <Flag className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          What happens when rules are broken
        </h2>
        <div className="flex flex-col gap-3">
          {ENFORCEMENT.map((e) => (
            <Card key={e.level} className="flex items-start gap-4 p-4">
              <Badge
                variant={e.level === "Ban" ? "error" : e.level === "Suspension" ? "warning" : "default"}
              >
                {e.level}
              </Badge>
              <p className="text-sm text-[var(--text-muted)] flex-1">{e.desc}</p>
            </Card>
          ))}
        </div>

        <p className="mt-8 text-sm text-[var(--text-muted)]">
          See something wrong?{" "}
          <a href="mailto:support@nascon.app" className="text-[var(--brand)] hover:underline">
            Tell us
          </a>{" "}
          or use the report button on any profile, photo, or message.
        </p>
      </main>
      <Footer />
    </>
  );
}
