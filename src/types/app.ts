/**
 * Application-level TypeScript types.
 * These are business-domain types used throughout the app.
 * Database row types are generated separately in types/database.ts.
 */

import type {
  ConnectionType,
  FaceVerifyStatus,
  Gender,
  GenderPreference,
  ReportReason,
  VisibilityOption,
} from "@/lib/config";

// ─── Shared primitives ────────────────────────────────────────────────────────

/** ISO 8601 datetime string */
export type ISODateString = string;

/** UUID string */
export type UUID = string;

/** Server Action response envelope */
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Flat form state for useActionState — always has both fields so TSX can
 * read `state.error` without discriminating the union first.
 */
export interface FormState {
  error: string;
  success: boolean;
  /** Optional message shown on success (e.g. "Email sent") */
  message?: string;
}

/** Paginated response */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ─── Institution ──────────────────────────────────────────────────────────────

export interface Institution {
  id: UUID;
  name: string;
  shortName?: string;
  slug: string;
  city: string;
  state: string;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: ISODateString;
}

// ─── Profile ──────────────────────────────────────────────────────────────────

export interface Profile {
  id: UUID;
  institutionId: UUID;
  displayName: string;
  bio: string | null;
  age: number;
  gender: Gender;
  genderPreference: GenderPreference;
  connectionType: ConnectionType;
  department: string | null;
  level: number | null;
  isVerified: boolean;
  isActive: boolean;
  isSuspended: boolean;
  lastActiveAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/** Profile with related data attached (used in discovery / detail views) */
export interface ProfileWithDetails extends Profile {
  institution: Institution;
  primaryPhoto: ProfilePhoto | null;
  photos: ProfilePhoto[];
  interests: Interest[];
}

// ─── Photos ───────────────────────────────────────────────────────────────────

export interface ProfilePhoto {
  id: UUID;
  profileId: UUID;
  storagePath: string;
  /** Signed URL — generated server-side, short-lived */
  signedUrl: string;
  isPrimary: boolean;
  displayOrder: number;
  createdAt: ISODateString;
}

// ─── Interests ────────────────────────────────────────────────────────────────

export interface Interest {
  id: UUID;
  name: string;
  category: string;
  isActive: boolean;
}

// ─── Face Verification ────────────────────────────────────────────────────────

export interface FaceVerification {
  id: UUID;
  profileId: UUID;
  provider: string;
  jobId: string;
  status: FaceVerifyStatus;
  verifiedAt: ISODateString | null;
  expiresAt: ISODateString | null;
}

// ─── Matching ─────────────────────────────────────────────────────────────────

export interface Like {
  id: UUID;
  likerId: UUID;
  likedId: UUID;
  createdAt: ISODateString;
}

export interface Match {
  id: UUID;
  profileAId: UUID;
  profileBId: UUID;
  matchedAt: ISODateString;
  isActive: boolean;
  unmatchedBy: UUID | null;
}

/** Match enriched with the other person's profile */
export interface MatchWithProfile extends Match {
  otherProfile: ProfileWithDetails;
  threadId: UUID | null;
}

// ─── Messaging ────────────────────────────────────────────────────────────────

export interface MessageThread {
  id: UUID;
  matchId: UUID;
  createdAt: ISODateString;
  lastMessageAt: ISODateString | null;
}

export interface Message {
  id: UUID;
  threadId: UUID;
  senderId: UUID;
  content: string;
  isRead: boolean;
  sentAt: ISODateString;
}

// ─── Reports & Safety ─────────────────────────────────────────────────────────

export interface Report {
  id: UUID;
  reporterId: UUID;
  reportedId: UUID;
  reason: ReportReason;
  description: string | null;
  status: "open" | "reviewed" | "resolved";
  createdAt: ISODateString;
  reviewedBy: UUID | null;
  reviewedAt: ISODateString | null;
}

export interface Block {
  blockerId: UUID;
  blockedId: UUID;
  createdAt: ISODateString;
}

// ─── User settings ────────────────────────────────────────────────────────────

export interface UserSettings {
  profileId: UUID;
  showInDiscover: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
  profileVisibility: VisibilityOption;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationType = "match" | "message" | "like" | "system";

export interface AppNotification {
  id: UUID;
  profileId: UUID;
  type: NotificationType;
  payload: Record<string, unknown>;
  isRead: boolean;
  createdAt: ISODateString;
}

// ─── Auth / session ───────────────────────────────────────────────────────────

/** The shape stored in auth.users + profile combined for session use */
export interface SessionUser {
  id: UUID;
  email: string;
  profile: Profile | null;
  /** True when profile + face verification is complete */
  isOnboarded: boolean;
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export type AdminRole = "admin" | "moderator";

export interface AdminUser extends Profile {
  role: AdminRole;
}
