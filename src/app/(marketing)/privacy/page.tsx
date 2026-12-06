import type { Metadata } from "next";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/landing/footer";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NasCon collects, uses, and protects your data.",
};

const SECTIONS: Array<{ heading: string; body: string[] }> = [
  {
    heading: "1. Who we are",
    body: [
      "NasCon (\"we\", \"us\") operates a campus social connection platform for students of tertiary institutions in Nasarawa State, Nigeria. This policy explains what data we collect and what we do with it, in accordance with the Nigeria Data Protection Regulation (NDPR) and the Nigeria Data Protection Act 2023.",
    ],
  },
  {
    heading: "2. Data we collect",
    body: [
      "Account data: your email address, display name, date of birth, gender, institution, department and level.",
      "Content data: photos you upload, your bio, interests you select, and messages you send.",
      "Usage data: which profiles you like, your matches, blocks and reports, and basic technical logs (device, browser, timestamps).",
      "We do NOT collect: your phone number (optional and only if you provide it), your exact location, or your financial details.",
    ],
  },
  {
    heading: "3. Face verification data",
    body: [
      "Liveness checks are processed by an independent verification provider. NasCon never receives or stores your selfie, facial images, or biometric templates — only a pass/fail result and a provider reference number. The provider processes the data under its own privacy terms, and images are not retained after the check completes.",
    ],
  },
  {
    heading: "4. How we use your data",
    body: [
      "To operate your account and show you the platform (discovery, matching, messaging).",
      "To keep the community safe: moderation, reports, suspensions and appeals.",
      "To notify you about matches, messages, and account changes you opted into.",
      "We do not sell your data. We do not share it with advertisers.",
    ],
  },
  {
    heading: "5. Who can see your data",
    body: [
      "Other students see only the profile information you choose to publish (display name, photos, bio, institution, department, level, interests). Your email address is never shown to other users.",
      "Your private messages are visible only to you and the person you are messaging. Moderators cannot browse conversations; they see a message only as a snapshot attached to a report you file.",
      "We disclose data to authorities only where legally required.",
    ],
  },
  {
    heading: "6. Your rights (NDPR)",
    body: [
      "You have the right to: access the data we hold about you; correct inaccurate data; withdraw consent; and request deletion of your data.",
      "Deleting your account (Settings → Delete account) permanently removes your profile, photos, matches, and messages. Some records may be retained briefly where required for fraud prevention or legal obligations.",
    ],
  },
  {
    heading: "7. Data retention",
    body: [
      "Account data is kept while your account is active. Messages are kept while the conversation exists. If you delete your account, personal data is removed within 30 days except where retention is legally required.",
    ],
  },
  {
    heading: "8. Security",
    body: [
      "Data is stored with database-level encryption and access controls. Photos are held in private storage and served via short-lived signed links. Only a minimal set of administrators can access account data for moderation, and every access is logged.",
    ],
  },
  {
    heading: "9. Contact",
    body: [
      "Data protection enquiries or requests: support@nascon.app. We respond within 30 days as required by the NDPR.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-14">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Last updated: December 2026
        </p>

        <div className="mt-8 flex flex-col gap-4">
          {SECTIONS.map((s) => (
            <Card key={s.heading} className="p-5">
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
