/**
 * NasCon Compatibility Scoring Engine
 *
 * Produces a 0–100 score and a human-readable explanation for why
 * two profiles are compatible. Scores are presented as signals, not
 * certainty — the UI must frame them accordingly.
 *
 * IMPORTANT: This model uses only non-sensitive shared attributes
 * (interests, connection intention, lifestyle choices). It never
 * uses gender, age, religion, or any protected characteristic
 * to infer compatibility.
 *
 * Weight configuration:
 *   - Shared interests (all categories):       25 pts
 *   - Connection intention alignment:          25 pts
 *   - Lifestyle interests overlap:             20 pts
 *   - Communication preference alignment:      15 pts
 *   - Academic + activity interests overlap:   15 pts
 *   Total possible:                           100 pts
 *
 * Weights are exported as COMPATIBILITY_WEIGHTS so they can be
 * adjusted without touching the scoring logic.
 */

export const COMPATIBILITY_WEIGHTS = {
  sharedInterests:        25,
  connectionIntention:    25,
  lifestyleInterests:     20,
  communicationPrefs:     15,
  academicActivityInterests: 15,
} as const;

/** Interest categories treated as "lifestyle" for scoring */
const LIFESTYLE_CATEGORIES = ["lifestyle", "faith", "arts"] as const;

/** Interest categories treated as "academic/activity" for scoring */
const ACADEMIC_ACTIVITY_CATEGORIES = ["tech", "sports"] as const;

// ─── Input types ──────────────────────────────────────────────────────────────

export interface ProfileSnapshot {
  id: string;
  connectionType: string;
  interestIds: string[];
  /** Interest ids keyed by category — derived from interests list */
  interestsByCategory: Record<string, string[]>;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
}

export interface CompatibilityResult {
  /** 0–100 integer score */
  score: number;
  /** Percentage label for display (e.g. "72%") */
  label: string;
  /** Tier classification for colour coding */
  tier: "high" | "medium" | "low";
  /** Array of human-readable reasons — shown to users */
  reasons: string[];
  /** Breakdown by factor for transparency */
  breakdown: {
    sharedInterests: number;
    connectionIntention: number;
    lifestyleInterests: number;
    communicationPrefs: number;
    academicActivityInterests: number;
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function intersection<T>(a: T[], b: T[]): T[] {
  const setB = new Set(b);
  return a.filter((x) => setB.has(x));
}

function categoryIds(snapshot: ProfileSnapshot, categories: readonly string[]): string[] {
  const ids: string[] = [];
  for (const cat of categories) {
    const catIds = snapshot.interestsByCategory[cat];
    if (catIds) ids.push(...catIds);
  }
  return ids;
}

/** Normalise a raw count to a max-capped score fraction */
function countScore(sharedCount: number, maxPts: number, maxCount = 5): number {
  return Math.min(sharedCount / maxCount, 1) * maxPts;
}

// ─── Main scorer ──────────────────────────────────────────────────────────────

export function calculateCompatibility(
  viewer: ProfileSnapshot,
  other: ProfileSnapshot,
): CompatibilityResult {
  const reasons: string[] = [];
  const breakdown = {
    sharedInterests:           0,
    connectionIntention:       0,
    lifestyleInterests:        0,
    communicationPrefs:        0,
    academicActivityInterests: 0,
  };

  // ── 1. Shared interests (all categories) — max 25 pts ────────────────────
  const sharedAll = intersection(viewer.interestIds, other.interestIds);
  breakdown.sharedInterests = Math.round(
    countScore(sharedAll.length, COMPATIBILITY_WEIGHTS.sharedInterests, 8),
  );
  if (sharedAll.length >= 5) {
    reasons.push(`You share ${sharedAll.length} interests in common.`);
  } else if (sharedAll.length >= 2) {
    reasons.push(`You have ${sharedAll.length} shared interests.`);
  }

  // ── 2. Connection intention alignment — max 25 pts ───────────────────────
  if (viewer.connectionType === other.connectionType) {
    breakdown.connectionIntention = COMPATIBILITY_WEIGHTS.connectionIntention;
    reasons.push(`You're both looking for the same type of connection.`);
  } else if (
    viewer.connectionType === "open" ||
    other.connectionType === "open"
  ) {
    // "open" is compatible with everything
    breakdown.connectionIntention = Math.round(
      COMPATIBILITY_WEIGHTS.connectionIntention * 0.6,
    );
    reasons.push(`One of you is open to different connection types.`);
  } else {
    breakdown.connectionIntention = 0;
  }

  // ── 3. Lifestyle interests — max 20 pts ───────────────────────────────────
  const viewerLifestyle = categoryIds(viewer, LIFESTYLE_CATEGORIES);
  const otherLifestyle  = categoryIds(other,  LIFESTYLE_CATEGORIES);
  const sharedLifestyle = intersection(viewerLifestyle, otherLifestyle);
  breakdown.lifestyleInterests = Math.round(
    countScore(sharedLifestyle.length, COMPATIBILITY_WEIGHTS.lifestyleInterests, 4),
  );
  if (sharedLifestyle.length >= 2) {
    reasons.push(`You share similar lifestyle interests.`);
  }

  // ── 4. Communication preferences — max 15 pts ────────────────────────────
  // Both prefer the same notification channels → signal similar communication style
  const viewerComm = Number(viewer.emailNotifications) + Number(viewer.pushNotifications);
  const otherComm  = Number(other.emailNotifications)  + Number(other.pushNotifications);
  if (viewerComm === otherComm) {
    breakdown.communicationPrefs = COMPATIBILITY_WEIGHTS.communicationPrefs;
    reasons.push(`You have compatible communication styles.`);
  } else {
    // Partial credit if at least one channel matches
    breakdown.communicationPrefs = Math.round(
      COMPATIBILITY_WEIGHTS.communicationPrefs * 0.4,
    );
  }

  // ── 5. Academic + activity interests — max 15 pts ─────────────────────────
  const viewerAcademic = categoryIds(viewer, ACADEMIC_ACTIVITY_CATEGORIES);
  const otherAcademic  = categoryIds(other,  ACADEMIC_ACTIVITY_CATEGORIES);
  const sharedAcademic = intersection(viewerAcademic, otherAcademic);
  breakdown.academicActivityInterests = Math.round(
    countScore(sharedAcademic.length, COMPATIBILITY_WEIGHTS.academicActivityInterests, 3),
  );
  if (sharedAcademic.length >= 1) {
    reasons.push(`You share academic or activity interests.`);
  }

  // ── Final score ───────────────────────────────────────────────────────────
  const raw =
    breakdown.sharedInterests +
    breakdown.connectionIntention +
    breakdown.lifestyleInterests +
    breakdown.communicationPrefs +
    breakdown.academicActivityInterests;

  const score = Math.min(100, Math.max(0, raw));
  const label = `${score}%`;
  const tier: CompatibilityResult["tier"] =
    score >= 65 ? "high" : score >= 35 ? "medium" : "low";

  if (reasons.length === 0) {
    reasons.push("You have different interests — sometimes opposites connect.");
  }

  return { score, label, tier, reasons, breakdown };
}

// ─── Build a ProfileSnapshot from raw DB data ─────────────────────────────────

export interface RawInterest {
  id: string;
  category: string;
}

export function buildSnapshot(
  profileId: string,
  connectionType: string,
  interests: RawInterest[],
  emailNotifications?: boolean,
  pushNotifications?: boolean,
): ProfileSnapshot {
  const interestIds = interests.map((i) => i.id);
  const interestsByCategory: Record<string, string[]> = {};
  for (const interest of interests) {
    const arr = interestsByCategory[interest.category] ?? [];
    arr.push(interest.id);
    interestsByCategory[interest.category] = arr;
  }
  return {
    id: profileId,
    connectionType,
    interestIds,
    interestsByCategory,
    emailNotifications,
    pushNotifications,
  };
}
