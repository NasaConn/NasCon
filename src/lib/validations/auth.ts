import { z } from "zod";
import { MIN_AGE } from "@/lib/config";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function minAgeDate(): Date {
  const d = new Date();
  d.setFullYear(d.getFullYear() - MIN_AGE);
  return d;
}

const passwordRules = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be 72 characters or fewer")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

// ─── Sign-up ──────────────────────────────────────────────────────────────────

export const signUpSchema = z
  .object({
    firstName:       z.string().min(1, "First name is required").max(50),
    displayName:     z.string().min(2, "Display name must be at least 2 characters").max(30),
    email:           z.string().email("Please enter a valid email address"),
    dateOfBirth: z
      .string()
      .min(1, "Date of birth is required")
      .refine((val) => !isNaN(new Date(val).getTime()), "Please enter a valid date")
      .refine(
        (val) => new Date(val) <= minAgeDate(),
        `You must be ${MIN_AGE} or older to register`,
      ),
    password:        passwordRules,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;

// ─── Sign-in ──────────────────────────────────────────────────────────────────

export const signInSchema = z.object({
  email:    z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type SignInInput = z.infer<typeof signInSchema>;

// ─── Forgot password ──────────────────────────────────────────────────────────

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ─── Reset password ───────────────────────────────────────────────────────────

export const resetPasswordSchema = z
  .object({
    password:        passwordRules,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
