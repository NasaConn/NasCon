import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";
import { Navbar }              from "@/components/shared/navbar";
import { HeroSection }         from "@/components/landing/hero-section";
import { IntroSection }        from "@/components/landing/intro-section";
import { ConnectionsSection }  from "@/components/landing/connections-section";
import { HowItWorksSection }   from "@/components/landing/how-it-works-section";
import { CommunitySection }    from "@/components/landing/community-section";
import { VerificationSection } from "@/components/landing/verification-section";
import { SafetySection }       from "@/components/landing/safety-section";
import { InstitutionsSection } from "@/components/landing/institutions-section";
import { FAQSection }          from "@/components/landing/faq-section";
import { Footer }              from "@/components/landing/footer";

// ─── SEO Metadata ─────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: `${siteConfig.name} – ${siteConfig.tagline}`,
  description: siteConfig.description,
  keywords: [
    "campus matchmaking Nigeria",
    "student connections Nasarawa",
    "IMAP Lafia social platform",
    "tertiary students Nasarawa State",
    "campus dating Nigeria",
    "study partner Nasarawa",
    "student friendship app Nigeria",
    "NasCon",
    "face verified student platform",
  ],
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: siteConfig.url,
    title: `${siteConfig.name} – ${siteConfig.tagline}`,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} – ${siteConfig.tagline}`,
    description: siteConfig.description,
    creator: "@nasconapp",
    site: "@nasconapp",
  },
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <>
      {/* Skip-to-content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-lg)] focus:bg-[var(--brand)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        {/* 1. Hero */}
        <HeroSection />

        {/* 2. Product Introduction */}
        <IntroSection />

        {/* 3. Connection Categories */}
        <ConnectionsSection />

        {/* 4. How It Works */}
        <HowItWorksSection />

        {/* 5. Campus Community */}
        <CommunitySection />

        {/* 6. Face Verification */}
        <VerificationSection />

        {/* 7. Privacy & Safety */}
        <SafetySection />

        {/* 8. Institutions */}
        <InstitutionsSection />

        {/* 9. FAQ */}
        <FAQSection />
      </main>

      {/* 10. Footer */}
      <Footer />
    </>
  );
}
