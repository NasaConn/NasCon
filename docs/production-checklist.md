# NasCon — Production Readiness Checklist

> Complete every item in this list before opening registration to students.
> Items marked 🔴 are hard blockers. Items marked 🟡 are strongly recommended.

---

## 1. Infrastructure

| # | Item | Status | Notes |
|---|---|---|---|
| 1.1 | 🔴 Vercel project created and linked to GitHub repo | ☐ | |
| 1.2 | 🔴 Custom domain configured in Vercel | ☐ | e.g. nascon.app |
| 1.3 | 🔴 SSL certificate active on custom domain | ☐ | Auto via Vercel |
| 1.4 | 🔴 Supabase project on a paid plan (Free plan pauses after 1 week inactivity) | ☐ | Upgrade to Pro |
| 1.5 | 🟡 Supabase daily database backups enabled | ☐ | Dashboard → Settings → Backups |
| 1.6 | 🟡 Supabase Point-in-Time Recovery enabled | ☐ | Available on Pro plan |

---

## 2. Environment variables (Vercel → Settings → Environment Variables)

| Variable | Required | Set? |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | 🔴 | ☐ Set to your production domain (no trailing slash) |
| `NEXT_PUBLIC_SUPABASE_URL` | 🔴 | ☐ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 🔴 | ☐ |
| `SUPABASE_SERVICE_ROLE_KEY` | 🔴 | ☐ Never expose — server-only |
| `RESEND_API_KEY` | 🔴 | ☐ Required for email verification |
| `RESEND_FROM_EMAIL` | 🔴 | ☐ e.g. noreply@nascon.app |
| `SMILEID_PARTNER_ID` | 🟡 | ☐ Required to enable face verification |
| `SMILEID_API_KEY` | 🟡 | ☐ |
| `SMILEID_WEBHOOK_SECRET` | 🟡 | ☐ |
| `NEXT_PUBLIC_SENTRY_DSN` | 🟡 | ☐ Error monitoring |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | 🟡 | ☐ Privacy-safe analytics |
| `BYTID_API_KEY` | ⚪ | ☐ Alternative verification provider |
| `BYTID_WEBHOOK_SECRET` | ⚪ | ☐ |

---

## 3. Supabase configuration

| # | Item | Status |
|---|---|---|
| 3.1 | 🔴 Site URL set to production domain | ☐ |
| 3.2 | 🔴 Redirect URLs include `https://yourdomain.com/auth/callback` | ☐ |
| 3.3 | 🔴 All 23 migrations applied (`supabase db push --remote`) | ☐ |
| 3.4 | 🔴 Seed data applied (institutions, departments, interests) | ☐ |
| 3.5 | 🔴 Custom SMTP configured (Supabase default is rate-limited to 3/hr) | ☐ |
| 3.6 | 🟡 Storage bucket `profile-photos` confirmed as private | ☐ |
| 3.7 | 🟡 Storage bucket `institution-logos` confirmed as public | ☐ |
| 3.8 | 🟡 Realtime enabled for `messages` and `message_threads` tables | ☐ |
| 3.9 | 🟡 First admin account promoted via SQL Editor | ☐ |

**Configure custom SMTP in Supabase:**
1. Dashboard → Authentication → SMTP Settings
2. Use Resend SMTP: host `smtp.resend.com`, port `465`, user `resend`, password = your Resend API key

---

## 4. Email (Resend)

| # | Item | Status |
|---|---|---|
| 4.1 | 🔴 Resend account created at resend.com | ☐ |
| 4.2 | 🔴 Sending domain verified (e.g. nascon.app) | ☐ |
| 4.3 | 🔴 API key set in Vercel env vars | ☐ |
| 4.4 | 🟡 Test email sent and received in inbox (not spam) | ☐ |
| 4.5 | 🟡 Supabase auth email templates customised with NasCon branding | ☐ |

---

## 5. Face verification

| # | Item | Status |
|---|---|---|
| 5.1 | SmileID partner account created | ☐ |
| 5.2 | SmileID sandbox tested with test credentials | ☐ |
| 5.3 | SmileID production credentials added to Vercel | ☐ |
| 5.4 | SmileID webhook URL configured: `https://yourdomain.com/api/webhooks/face-verify` | ☐ |
| 5.5 | Privacy review completed: verified no biometric data stored | ☐ |
| **Status: DEFERRED** — Verification UI is hidden. Enable after completing 5.1–5.5. | | |

---

## 6. Security

| # | Item | Status |
|---|---|---|
| 6.1 | 🔴 Security penetration suite passed (30/30) | ✅ Done |
| 6.2 | 🔴 npm audit: 0 vulnerabilities | ✅ Done |
| 6.3 | 🔴 is_verified self-assignment blocked (migration 022) | ✅ Done |
| 6.4 | 🔴 Admin role cannot be self-granted | ✅ Done |
| 6.5 | 🔴 Private storage bucket not publicly accessible | ✅ Done |
| 6.6 | 🟡 CSP headers configured in next.config.ts | ✅ Done |
| 6.7 | 🟡 HSTS header active in production | ✅ (auto, production only) |
| 6.8 | 🟡 Service role key confirmed absent from browser bundle | ✅ Done |

---

## 7. Legal

| # | Item | Status |
|---|---|---|
| 7.1 | 🔴 Terms of Service page live at /terms | ✅ Done |
| 7.2 | 🔴 Privacy Policy page live at /privacy | ✅ Done |
| 7.3 | 🔴 Community Guidelines page live at /community-guidelines | ✅ Done |
| 7.4 | 🟡 Legal pages reviewed by a Nigerian legal practitioner | ☐ |
| 7.5 | 🟡 NDPR Data Controller registration | ☐ |

---

## 8. Moderation readiness

| # | Item | Status |
|---|---|---|
| 8.1 | 🔴 At least one admin account promoted | ☐ |
| 8.2 | 🔴 Admin dashboard accessible at /admin | ✅ Done |
| 8.3 | 🔴 Report → review → action workflow tested end-to-end | ☐ |
| 8.4 | 🔴 Account deletion tested (data fully removed) | ☐ |
| 8.5 | 🟡 Moderator response SLA defined (recommend 24 hours) | ☐ |
| 8.6 | 🟡 Dedicated support email monitored | ☐ support@nascon.app |

---

## 9. Beta launch readiness

| # | Item | Status |
|---|---|---|
| 9.1 | 🔴 Beta waitlist page live at /beta | ✅ Done |
| 9.2 | 🔴 beta_waitlist migration applied (023) | ☐ |
| 9.3 | 🔴 At least 5 test accounts fully onboarded and functional | ☐ |
| 9.4 | 🔴 Matching and messaging tested between two real accounts | ✅ Done |
| 9.5 | 🟡 Campus ambassador briefed at each institution | ☐ |
| 9.6 | 🟡 Social media accounts created for the product | ☐ |

---

## 10. Monitoring

| # | Item | Status |
|---|---|---|
| 10.1 | 🟡 Sentry DSN added to Vercel | ☐ |
| 10.2 | 🟡 Plausible domain configured | ☐ |
| 10.3 | 🟡 Vercel deployment notifications enabled | ☐ |
| 10.4 | 🟡 Supabase database usage alerts configured | ☐ |
