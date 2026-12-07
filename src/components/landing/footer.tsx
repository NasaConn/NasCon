import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";

const CURRENT_YEAR = 2026;

const LEGAL_LINKS = [
  { label: "Terms of Use",         href: "/terms" },
  { label: "Privacy Policy",       href: "/privacy" },
  { label: "Community Guidelines", href: "/community-guidelines" },
] as const;

const PRODUCT_LINKS = [
  { label: "How it works",  href: "#how-it-works" },
  { label: "Connections",   href: "#connections" },
  { label: "Institutions",  href: "#institutions" },
  { label: "FAQ",           href: "#faq" },
] as const;

const ACCOUNT_LINKS = [
  { label: "Create account", href: "/sign-up" },
  { label: "Sign in",        href: "/sign-in" },
] as const;

const CONTACT_LINKS = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    href: "https://wa.me/2349118031298",
    display: "+234 911 803 1298",
    external: true,
  },
  {
    icon: Mail,
    label: "Email",
    href: "mailto:ericonoja0@gmail.com",
    display: "ericonoja0@gmail.com",
    external: false,
  },
] as const;

export function Footer() {
  return (
    <footer
      className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-14 sm:px-6 wood-texture-card"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              className="text-xl font-bold tracking-tight text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors w-fit display-heading"
              aria-label="NasCon home"
            >
              NasCon
            </Link>
            <p className="text-sm leading-relaxed text-[var(--color-ivory-300)]">
              Connect. Match. Thrive.
            </p>
            <p className="text-sm text-[var(--color-ivory-300)]">
              Campus social connections for tertiary students in Nasarawa State, Nigeria.
            </p>

            {/* Contact */}
            <div className="flex flex-col gap-2 mt-1">
              {CONTACT_LINKS.map(({ icon: Icon, label, href, display, external }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-2 text-sm text-[var(--color-ivory-300)] hover:text-[var(--brand)] transition-colors"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                  {display}
                </a>
              ))}
            </div>
          </div>

          {/* Product links */}
          <nav aria-label="Product navigation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--color-ivory-300)]">
              Platform
            </p>
            <ul className="flex flex-col gap-2.5" role="list">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--color-ivory-300)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account links */}
          <nav aria-label="Account navigation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--color-ivory-300)]">
              Account
            </p>
            <ul className="flex flex-col gap-2.5" role="list">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--color-ivory-300)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal links */}
          <nav aria-label="Legal navigation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--color-ivory-300)]">
              Legal
            </p>
            <ul className="flex flex-col gap-2.5" role="list">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--color-ivory-300)] hover:text-[var(--text-primary)] transition-colors"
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
          <div className="flex flex-col items-center justify-between gap-3 text-xs text-[var(--color-ivory-300)] sm:flex-row">
            <p>
              © {CURRENT_YEAR} NasCon. All rights reserved.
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
