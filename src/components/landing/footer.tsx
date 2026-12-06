import Link from "next/link";
import { Mail, ExternalLink } from "lucide-react";
import { siteConfig } from "@/lib/config";

const CURRENT_YEAR = 2026;

const LEGAL_LINKS = [
  { label: "Terms of Use",           href: "/terms" },
  { label: "Privacy Policy",         href: "/privacy" },
  { label: "Community Guidelines",   href: "/community-guidelines" },
  { label: "Contact",                href: `mailto:${siteConfig.supportEmail}` },
] as const;

const PRODUCT_LINKS = [
  { label: "How it works",    href: "#how-it-works" },
  { label: "Connections",     href: "#connections" },
  { label: "Verification",    href: "#verification" },
  { label: "Institutions",    href: "#institutions" },
  { label: "FAQ",             href: "#faq" },
] as const;

const ACCOUNT_LINKS = [
  { label: "Create account", href: "/sign-up" },
  { label: "Sign in",        href: "/sign-in" },
] as const;

const SOCIAL_LINKS = [
  { icon: ExternalLink, label: "Twitter / X",  href: siteConfig.socials.twitter },
  { icon: ExternalLink, label: "Instagram",     href: siteConfig.socials.instagram },
  { icon: Mail,         label: "Email support", href: `mailto:${siteConfig.supportEmail}` },
] as const;

export function Footer() {
  return (
    <footer
      className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-14 sm:px-6"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-bold tracking-tight text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors w-fit"
              aria-label={`${siteConfig.name} home`}
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand)] text-sm font-black text-white"
                aria-hidden="true"
              >
                N
              </span>
              {siteConfig.name}
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              {siteConfig.tagline}
            </p>
            <p className="text-sm text-[var(--text-muted)]">
              Campus social connections for tertiary students in Nasarawa State, Nigeria.
            </p>

            {/* Social links */}
            <div className="flex items-center gap-2 mt-1">
              {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Product links */}
          <nav aria-label="Product navigation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Platform
            </p>
            <ul className="flex flex-col gap-2.5" role="list">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account links */}
          <nav aria-label="Account navigation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Account
            </p>
            <ul className="flex flex-col gap-2.5" role="list">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal links */}
          <nav aria-label="Legal navigation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Legal
            </p>
            <ul className="flex flex-col gap-2.5" role="list">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Divider */}
        <div className="mt-12 border-t border-[var(--border)] pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-xs text-[var(--text-muted)] sm:flex-row">
            <p>
              © {CURRENT_YEAR} {siteConfig.name}. All rights reserved.
            </p>
            <p>
              Built for campus life in Nasarawa State, Nigeria.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
