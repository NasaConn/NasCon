import Link from "next/link";
import { redirect } from "next/navigation";
import { Compass, Heart, MessageCircle, User, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/actions/auth";
import { getUnreadNotificationCount } from "@/actions/match";
import { amIAdmin } from "@/actions/admin";
import { NotificationBell } from "@/components/shared/notification-bell";

const NAV_LINKS = [
  { href: "/discover",     label: "Discover",  Icon: Compass },
  { href: "/matches",      label: "Matches",   Icon: Heart },
  { href: "/messages",     label: "Messages",  Icon: MessageCircle },
  { href: "/profile/edit", label: "Profile",   Icon: User },
] as const;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("id, display_name, onboarding_completed, is_banned, is_suspended")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) redirect("/onboarding/step-1");

  type P = {
    display_name: string;
    onboarding_completed: boolean;
    is_banned: boolean;
    is_suspended: boolean;
  };
  const p = (profile as P | null)!;
  const displayName = p.display_name ?? "";
  const onboarded   = p.onboarding_completed ?? false;

  if (!onboarded) redirect("/onboarding/step-1");

  // Suspended or banned users get the appeal screen, not the app
  if (p.is_banned) redirect("/suspended?type=ban");
  if (p.is_suspended) redirect("/suspended?type=suspension");

  const unreadCount = await getUnreadNotificationCount();
  const isAdmin = await amIAdmin();

  return (
    <div className="flex min-h-svh flex-col bg-[var(--bg-page)]">
      {/* ── Top nav ───────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-[var(--z-raised)] border-b border-[var(--border)] bg-[var(--bg-elevated)]/90 backdrop-blur-md wood-texture-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link
            href="/discover"
            className="text-lg font-bold text-[var(--brand)] tracking-tight hover:text-[var(--brand-hover)] transition-colors"
          >
            NasCon
          </Link>

          <nav className="hidden sm:flex items-center gap-1" aria-label="Application navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-[var(--radius-md)] px-3 py-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className="rounded-[var(--radius-md)] px-3 py-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-1">
            {/* Settings gear */}
            <Link
              href="/settings"
              aria-label="Settings"
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
            </Link>

            {/* Notification bell */}
            <NotificationBell initialCount={unreadCount} />

            <span className="hidden sm:block text-sm text-[var(--text-muted)] max-w-[120px] truncate ml-1">
              {displayName}
            </span>

            <form action={signOut}>
              <button
                type="submit"
                className="rounded-[var(--radius-md)] px-3 py-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-error-muted)] transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* ── Mobile bottom nav ─────────────────────────────────────────── */}
      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-[var(--z-raised)] border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur-sm"
        aria-label="Mobile navigation"
      >
        <div className="flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[var(--text-muted)] hover:text-[var(--brand)] transition-colors"
            >
              <link.Icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-[9px] font-medium">{link.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:pb-6 page-enter">
        {children}
      </main>
    </div>
  );
}
