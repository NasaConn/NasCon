"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  signUpSchema,
  signInSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";
import { siteConfig, MIN_AGE } from "@/lib/config";
import type { FormState } from "@/types/app";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ageFromDob(dob: string): number {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
}

const ok   = (message?: string): FormState => ({ success: true,  error: "", message });
const fail = (error: string):    FormState => ({ success: false, error });

// ─── Sign up ──────────────────────────────────────────────────────────────────
// Returns { success, error, message } — email stored in message on success.

export async function signUp(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = {
    firstName:       formData.get("firstName"),
    displayName:     formData.get("displayName"),
    email:           formData.get("email"),
    dateOfBirth:     formData.get("dateOfBirth"),
    password:        formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const { firstName, displayName, email, dateOfBirth, password } = parsed.data;

  // Server-side age enforcement — not just a client check
  if (ageFromDob(dateOfBirth) < MIN_AGE) {
    return fail(`You must be ${MIN_AGE} or older to register.`);
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback?next=/onboarding/step-1`,
      data: {
        first_name:    firstName,
        display_name:  displayName,
        date_of_birth: dateOfBirth,
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return fail("An account with this email already exists. Try signing in.");
    }
    return fail(error.message);
  }

  // Store the email in `message` so the success state can display it
  return ok(email);
}

// ─── Sign in ──────────────────────────────────────────────────────────────────

export async function signIn(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = {
    email:    formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) return fail("Incorrect email or password.");

  // Check if the user has completed onboarding (profile row exists + flag)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("id, onboarding_completed")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile) redirect("/onboarding/step-1");

  if (!(profile as { onboarding_completed: boolean }).onboarding_completed) {
    redirect("/onboarding/step-1");
  }

  redirect("/discover");
}

// ─── Sign out ─────────────────────────────────────────────────────────────────

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ─── Resend verification email ────────────────────────────────────────────────

export async function resendVerification(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = formData.get("email")?.toString().trim();
  if (!email) return fail("Email is required.");

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback?next=/onboarding/step-1`,
    },
  });

  if (error) return fail(error.message);
  return ok("Verification email resent.");
}

// ─── Forgot password ──────────────────────────────────────────────────────────

export async function forgotPassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = { email: formData.get("email") };
  const parsed = forgotPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid email");
  }

  const supabase = await createClient();

  // Always return success — prevents email enumeration
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteConfig.url}/auth/callback?next=/reset-password`,
  });

  return ok("If that email is registered, a reset link is on its way.");
}

// ─── Reset password ───────────────────────────────────────────────────────────

export async function resetPassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = {
    password:        formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) return fail(error.message);

  redirect("/sign-in?message=password-updated");
}

// ─── Delete account ───────────────────────────────────────────────────────────

export async function deleteAccount(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const confirmation = formData.get("confirmation")?.toString();
  if (confirmation !== "DELETE") {
    return fail("Please type DELETE to confirm.");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return fail(error.message);

  await supabase.auth.signOut();
  redirect("/?message=account-deleted");
}
