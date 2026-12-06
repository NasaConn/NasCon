import { ScanFace, ShieldCheck, Database, Eye, CheckCircle2 } from "lucide-react";

const STEPS = [
  {
    icon: ScanFace,
    title: "Brief liveness check",
    body: "During onboarding, you are asked to complete a short face liveness check using your phone or laptop camera. This takes about 30 seconds.",
  },
  {
    icon: CheckCircle2,
    title: "Liveness, not identity",
    body: "The check confirms you are a real, live person — not a photo or recording. It does not check your name, ID number, or any government document.",
  },
  {
    icon: Database,
    title: "Nothing biometric is stored",
    body: "No biometric data is ever stored on NasCon's servers. Only a pass/fail result and a reference code from our verification partner are recorded.",
  },
  {
    icon: Eye,
    title: "Your verification is private",
    body: "Other users never see your verification details. They only see a small verified badge on your profile, indicating you passed the liveness check.",
  },
] as const;

const WHY_POINTS = [
  "Prevents fake accounts and catfishing",
  "Protects members from bots and automated profiles",
  "Builds trust across the entire community",
  "Required only once during account setup",
] as const;

export function VerificationSection() {
  return (
    <section
      id="verification"
      className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-20 sm:px-6"
      aria-labelledby="verification-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          {/* Left — explanation */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
              Face verification
            </p>
            <h2
              id="verification-heading"
              className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              Real people,{" "}
              <span className="text-[var(--brand)]">verified</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
              Every NasCon member completes a face liveness check before their
              profile becomes visible. This single step significantly reduces fake
              accounts without requiring you to upload any government ID.
            </p>

            {/* Why section */}
            <div className="mt-8">
              <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
                Why we require this
              </h3>
              <ul className="flex flex-col gap-3" role="list">
                {WHY_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                      aria-hidden="true"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {/* Privacy note */}
            <div className="mt-8 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-card)] p-5">
              <p className="text-sm font-medium text-[var(--text-primary)] mb-1">
                Your privacy is protected
              </p>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                The liveness check is processed entirely by our third-party
                verification partner. NasCon never receives, stores, or processes
                your facial image or biometric data. We only receive a pass/fail
                result.
              </p>
            </div>
          </div>

          {/* Right — how it works steps */}
          <div>
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              How the process works
            </h3>
            <div className="flex flex-col gap-4">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex gap-4 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-card)] p-5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-muted)]">
                      <Icon className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-[var(--text-muted)]">
                          0{idx + 1}
                        </span>
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                          {step.title}
                        </h4>
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                        {step.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
