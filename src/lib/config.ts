/**
 * Central application configuration.
 * All values are derived from environment variables or safe defaults.
 * Never import this in Client Components — use siteConfig for public values.
 */

export const siteConfig = {
  name: "NasCon",
  tagline: "Connect. Match. Thrive.",
  description:
    "The campus social connection platform for students at tertiary institutions in Nasarawa State, Nigeria.",
  url: process.env["NEXT_PUBLIC_APP_URL"] ?? "http://localhost:3000",
  supportEmail: "ericonoja0@gmail.com",
  whatsapp: "+2349118031298",
  socials: {
    twitter: "https://twitter.com/nasconapp",
    instagram: "https://instagram.com/nasconapp",
    whatsapp: "https://wa.me/2349118031298",
    email: "mailto:ericonoja0@gmail.com",
  },
  /** First launch institution */
  defaultInstitution: {
    name: "Isa Mustapha Agwai Polytechnic",
    shortName: "IMAP",
    slug: "imap",
    city: "Lafia",
    state: "Nasarawa",
  },
} as const;

/** Connection / intent types available on the platform */
export const CONNECTION_TYPES = [
  { value: "romantic", label: "Romantic" },
  { value: "friendship", label: "Friendship" },
  { value: "study", label: "Study Partner" },
  { value: "open", label: "Open to Anything" },
] as const;

export type ConnectionType = (typeof CONNECTION_TYPES)[number]["value"];

/** Academic levels */
export const ACADEMIC_LEVELS = [100, 200, 300, 400, 500, 600] as const;
export type AcademicLevel = (typeof ACADEMIC_LEVELS)[number];

/** Gender options */
export const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export type Gender = (typeof GENDERS)[number]["value"];

/** Gender preference options (for discovery) */
export const GENDER_PREFERENCES = [
  { value: "male", label: "Men" },
  { value: "female", label: "Women" },
  { value: "everyone", label: "Everyone" },
] as const;

export type GenderPreference = (typeof GENDER_PREFERENCES)[number]["value"];

/** Profile visibility options */
export const VISIBILITY_OPTIONS = [
  { value: "everyone", label: "Everyone" },
  { value: "matches_only", label: "Matches only" },
  { value: "hidden", label: "Hidden" },
] as const;

export type VisibilityOption = (typeof VISIBILITY_OPTIONS)[number]["value"];

/** Report reason options */
export const REPORT_REASONS = [
  { value: "fake_profile",   label: "Fake profile" },
  { value: "impersonation",  label: "Impersonation" },
  { value: "harassment",     label: "Harassment or bullying" },
  { value: "inappropriate",  label: "Inappropriate content" },
  { value: "spam",           label: "Spam" },
  { value: "scam",           label: "Scam or fraud" },
  { value: "threats",        label: "Threats or violence" },
  { value: "underage",       label: "Underage user" },
  { value: "other",          label: "Other" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["value"];

/** Face verification providers */
export const FACE_VERIFY_PROVIDERS = ["smile_identity"] as const;
export type FaceVerifyProvider = (typeof FACE_VERIFY_PROVIDERS)[number];

/** Face verification status values */
export const FACE_VERIFY_STATUSES = [
  "pending",
  "passed",
  "failed",
  "expired",
] as const;
export type FaceVerifyStatus = (typeof FACE_VERIFY_STATUSES)[number];

/** Minimum age requirement */
export const MIN_AGE = 18;

/** Maximum photos per profile */
export const MAX_PROFILE_PHOTOS = 6;

/** Photo file size limit (5 MB) */
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;

/** Allowed photo MIME types */
export const ALLOWED_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

/** Supabase Storage bucket for profile photos */
export const PROFILE_PHOTOS_BUCKET = "profile-photos";

/** Default pagination page size */
export const DEFAULT_PAGE_SIZE = 20;
