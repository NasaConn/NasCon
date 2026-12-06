import type { Metadata } from "next";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/landing/footer";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using NasCon.",
};

const SECTIONS: Array<{ heading: string; body: string[] }> = [
  {
    heading: "1. Acceptance",
    body: [
      "By creating a NasCon account you agree to these Terms of Service. If you do not agree, do not use the platform. NasCon is operated for students of participating tertiary institutions in Nasarawa State, Nigeria.",
    ],
  },
  {
    heading: "2. Eligibility",
    body: [
      "You must be at least 18 years old and a currently enrolled student at a participating institution. One account per person. You are responsible for keeping your password secure.",
    ],
  },
  {
    heading: "3. Your account and content",
    body: [
      "You own the content you upload (photos, bio, messages). You grant NasCon a licence to host and display that content within the platform for the purpose of operating the service.",
      "You must not upload content that is unlawful, sexually explicit, hateful, violent, or that infringes another person's rights. You must not impersonate another person.",
    ],
  },
  {
    heading: "4. Acceptable use",
    body: [
      "You agree not to: harass, threaten, or defame other users; send spam or commercial solicitations; attempt to scrape, reverse-engineer, or overload the platform; circumvent bans or blocks; or use the platform for prostitution, trafficking, or any illegal activity.",
      "Violations may result in a warning, suspension, or permanent ban, at our discretion and proportionate to the violation.",
    ],
  },
  {
    heading: "5. Matches and messaging",
    body: [
      "NasCon enables connections between consenting adults. The platform is not a guarantee of anyone's identity, background, or intentions. You are solely responsible for your interactions with other users. Never share financial information, and never send money to anyone you met here.",
    ],
  },
  {
    heading: "6. Moderation and enforcement",
    body: [
      "We may review reports and suspend or ban accounts that violate these Terms. Suspended or banned users may appeal through the in-app appeal process. We may preserve records required to enforce these Terms or comply with law.",
    ],
  },
  {
    heading: "7. Availability and changes",
    body: [
      "The service is provided 'as is'. We may add, change, or remove features, and may discontinue the service with notice. We may update these Terms; material changes will be announced in-app, and continued use after changes means you accept them.",
    ],
  },
  {
    heading: "8. Liability",
    body: [
      "To the fullest extent permitted by Nigerian law, NasCon is not liable for indirect or consequential damages arising from your use of the platform, including losses arising from interactions with other users.",
    ],
  },
  {
    heading: "9. Governing law",
    body: [
      "These Terms are governed by the laws of the Federal Republic of Nigeria. Disputes shall be resolved in the courts of Nasarawa State, Nigeria.",
    ],
  },
  {
    heading: "10. Contact",
    body: [
      "Questions about these Terms: support@nascon.app.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-14">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Last updated: December 2026
        </p>

        <div className="mt-8 flex flex-col gap-4">
          {SECTIONS.map((s) => (
            <Card key={s.heading} className="p-5" id={s.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
              <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                {s.heading}
              </h2>
              {s.body.map((p, i) => (
                <p key={i} className="text-sm leading-relaxed text-[var(--text-muted)] mb-2 last:mb-0">
                  {p}
                </p>
              ))}
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
