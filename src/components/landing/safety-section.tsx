import { EyeOff, Ban, Flag, Settings2, Lock, UserX } from "lucide-react";

const CONTROLS = [
  {
    icon: EyeOff,
    title: "Profile visibility",
    description:
      "Choose who can see your profile: everyone, matched users only, or set it to hidden while you take a break.",
  },
  {
    icon: Ban,
    title: "Block any user",
    description:
      "Block someone instantly. They will no longer see your profile, and you will not see theirs — in discovery or messaging.",
  },
  {
    icon: Flag,
    title: "Report inappropriate behaviour",
    description:
      "Report a profile or conversation with a single tap. Every report is reviewed by the NasCon moderation team.",
  },
  {
    icon: Settings2,
    title: "Control what you share",
    description:
      "Your email address is never shown to other users. You decide your display name, what photos to upload, and what your bio says.",
  },
  {
    icon: Lock,
    title: "Private messaging",
    description:
      "Direct messages are only possible between two users who have mutually matched. Nobody can message you out of nowhere.",
  },
  {
    icon: UserX,
    title: "Account deletion",
    description:
      "Delete your account at any time. When you do, your profile, photos, and messages are permanently removed from the platform.",
  },
] as const;

export function SafetySection() {
  return (
    <section
      id="safety"
      className="px-4 py-20 sm:px-6"
      aria-labelledby="safety-heading"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Privacy & safety
          </p>
          <h2
            id="safety-heading"
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            You are always{" "}
            <span className="text-[var(--brand)]">in control</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
            Safety on NasCon is not an afterthought. Every privacy feature described
            below is built into the platform from day one — not added later in
            response to problems.
          </p>
        </div>

        {/* Controls grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CONTROLS.map((ctrl) => {
            const Icon = ctrl.icon;
            return (
              <div
                key={ctrl.title}
                className="flex items-start gap-4 rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-card)] p-5"
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--bg-elevated)]">
                  <Icon className="h-4.5 w-4.5 text-[var(--text-muted)]" aria-hidden="true" style={{ height: "1.125rem", width: "1.125rem" }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {ctrl.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">
                    {ctrl.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* NDPR note */}
        <div className="mt-10 mx-auto max-w-2xl rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            NasCon is designed to comply with the{" "}
            <strong className="text-[var(--text-secondary)]">
              Nigeria Data Protection Regulation (NDPR)
            </strong>
            . You have the right to access, correct, and delete your personal data
            at any time.{" "}
            <a href="/privacy" className="text-[var(--brand)] hover:underline">
              Read our Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
