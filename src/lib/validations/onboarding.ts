import { z } from "zod";

// ─── Onboarding Step 1 — identity ────────────────────────────────────────────

export const onboardingStep1Schema = z.object({
  displayName:   z.string().min(2, "Display name must be at least 2 characters").max(30),
  institutionId: z.string().min(1, "Please select your institution"),
  gender: z.enum(["male", "female", "prefer_not_to_say"] as const, {
    error: "Please select your gender",
  }),
});

export type OnboardingStep1Input = z.infer<typeof onboardingStep1Schema>;

// ─── Onboarding Step 2 — academic + intent ────────────────────────────────────

export const onboardingStep2Schema = z.object({
  departmentId: z.string().min(1).optional().or(z.literal("")),
  level: z
    .string()
    .optional()
    .refine(
      (v) => !v || ["100", "200", "300", "400", "500", "600"].includes(v),
      "Please select a valid level",
    ),
  connectionType: z.enum(["romantic", "friendship", "study", "open"] as const, {
    error: "Please select a connection type",
  }),
  bio: z.string().max(300, "Bio must be 300 characters or fewer").optional().or(z.literal("")),
});

export type OnboardingStep2Input = z.infer<typeof onboardingStep2Schema>;

// ─── Onboarding Step 3 — preferences ─────────────────────────────────────────

export const onboardingStep3Schema = z.object({
  genderPreference: z.enum(["male", "female", "everyone"] as const, {
    error: "Please select a preference",
  }),
  interestIds: z.array(z.string().uuid()).max(10, "You can select at most 10 interests"),
});

export type OnboardingStep3Input = z.infer<typeof onboardingStep3Schema>;
