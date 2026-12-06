import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/actions/auth";
import { amIAdmin } from "@/actions/admin";

// Admin nav — Lucide icons in a server component are fine (they render SVG only)
import { LayoutDashboard, Flag, Users, MessageSquareWarning, ScrollText } from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin",           label: "Overview",   Icon: LayoutDashboard },
  { href: "/admin/reports",   label: "Reports",    Icon: Flag },
  { href: "/admin/appeals",   label: "Appeals",    Icon: MessageSquareWarning },
  { href: "/admin/users",     label: "Users",      Icon: Users },
  { href: "/admin/audit",    label: "Audit log",  Icon: ScrollText },
] as const;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  // ── SERVER-SIDE ROLE CHECK — the only gate that matters ──────────────────
  const isAdmin = await amIAdmin();
  if (!isAdmin) {
    // Not an admin → send back to the app (or sign-in)
    redirect("/discover");
  }

  return (
    <div className="flex min-h-svh flex-col bg-[var(--bg-page)]">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-[var(--z-raised)] border-b border-[var(--border)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-base font-bold text-[var(--brand)] tracking-tight">
              NasCon Admin
            </Link>
            <Link
              href="/discover"
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              ← Back to app
            </Link>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-[var(--radius-md)] px-3 py-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-error-muted)] transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>

        {/* Sub nav */}
        <nav className="mx-auto max-w-6xl px-4 pb-2 flex gap-1 overflow-x-auto" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors whitespace-nowrap"
            >
              <item.Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>
    </div>
  );
}
