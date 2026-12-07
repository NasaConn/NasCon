"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Connections",  href: "#connections" },
  { label: "Institutions", href: "#institutions" },
  { label: "FAQ",          href: "#faq" },
] as const;

/* ── Glass-bubble NasCon logo for the navbar ─────────────────────────────── */
function NasConLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size * 3.2}
      height={size}
      viewBox="0 0 128 40"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="nb-fill" cx="30%" cy="25%" r="70%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="100%" stopColor="rgba(196,127,42,0.06)" />
        </radialGradient>
        <filter id="nb-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Logo icon bubble */}
      <rect x="0" y="2" width="36" height="36" rx="10" ry="10"
        fill="url(#nb-fill)"
        stroke="rgba(196,127,42,0.5)" strokeWidth="1" />
      <ellipse cx="10" cy="8" rx="7" ry="3" fill="rgba(255,255,255,0.18)" />
      {/* N inside the icon */}
      <text x="18" y="27" textAnchor="middle"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="700" fontSize="20" fill="#c4a06a"
        filter="url(#nb-glow)">N</text>

      {/* Wordmark */}
      <text x="44" y="27"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="600" fontSize="18"
        fill="rgba(196,127,42,0.9)"
        filter="url(#nb-glow)"
        style={{ letterSpacing: "0.01em" }}
      >
        NasCon
      </text>
    </svg>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMenuOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[var(--z-modal)] transition-all duration-300",
        scrolled
          ? "border-b border-[var(--border)] bg-[var(--bg-page)]/95 backdrop-blur-md shadow-[var(--shadow-sm)] wood-texture-card"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-[var(--brand)] rounded-sm"
          aria-label="NasCon home"
        >
          <NasConLogo size={36} />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-[var(--radius-md)] px-3 py-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/sign-in"
            className="rounded-[var(--radius-lg)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-[var(--radius-lg)] bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors shadow-[var(--shadow-sm)]"
          >
            Get started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="flex md:hidden h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        role="navigation"
        aria-label="Mobile navigation"
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 ease-[var(--ease-out)]",
          "border-b border-[var(--border)] bg-[var(--bg-page)]/98 backdrop-blur-md",
          menuOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0 pointer-events-none",
        )}
      >
        <div className="flex flex-col gap-1 px-4 py-4">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-[var(--radius-lg)] px-4 py-3 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="mt-3 flex flex-col gap-2 border-t border-[var(--border)] pt-4">
            <Link
              href="/sign-in"
              onClick={() => setMenuOpen(false)}
              className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] px-4 py-2.5 text-center text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              onClick={() => setMenuOpen(false)}
              className="rounded-[var(--radius-lg)] bg-[var(--brand)] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors"
            >
              Create free account
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
