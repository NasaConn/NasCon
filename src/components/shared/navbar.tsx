"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { siteConfig } from "@/lib/config";

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Connections", href: "#connections" },
  { label: "Verification", href: "#verification" },
  { label: "Institutions", href: "#institutions" },
  { label: "FAQ", href: "#faq" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close menu on resize to desktop */
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* Prevent body scroll when menu open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[var(--z-modal)] transition-all duration-300",
        scrolled
          ? "border-b border-[var(--border)] bg-[var(--bg-page)]/95 backdrop-blur-md shadow-[var(--shadow-sm)]"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--brand)] rounded-sm"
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
