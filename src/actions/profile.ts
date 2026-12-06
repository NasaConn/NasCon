"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  onboardingStep1Schema,
  onboardingStep3Schema,
} from "@/lib/validations/onboarding";
import type { FormState, Institution } from "@/types/app";

const fail = (error: string): FormState => ({ success: false, error });

async function db(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; client: SupabaseClientAny }> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { supabase, client: supabase as any };
}

/** Loose Supabase client type — bypasses broken generic inference on stubs */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseClientAny = any;

// ─── Get active institutions ──────────────────────────────────────────────────

type InstitutionRow = {
  id: string; name: string; short_name: string | null;
  slug: string; city: string; state: string;
  logo_url: string | null; is_active: boolean; created_at: string;
};

export async function getInstitutions(): Promise<Institution[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("institutions")
    .select("id, name, short_name, slug, city, state, logo_url, is_active, created_at")
    .eq("is_active", true)
    .order("name");

  if (error || !data) return [];

  return (data as unknown as InstitutionRow[]).map((row) => ({
    id:        row.id,
    name:      row.name,
    shortName: row.short_name ?? undefined,
    slug:      row.slug,
    city:      row.city,
    state:     row.state,
    logoUrl:   row.logo_url,
    isActive:  row.is_active,
    createdAt: row.created_at,
  }));
}

// ─── Get departments ──────────────────────────────────────────────────────────

export async function getDepartments(
  institutionId: string,
): Promise<{ id: string; name: string }[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("departments")
    .select("id, name")
    .eq("institution_id", institutionId)
    .eq("is_active", true)
    .order("name");

  if (error || !data) return [];
  return data as unknown as Array<{ id: string; name: string }>;
}

// ─── Get interests ────────────────────────────────────────────────────────────

export async function getInterests(): Promise<
  { id: string; name: string; category: string }[]
> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("interests")
    .select("id, name, category")
    .eq("is_active", true)
    .order("category")
    .order("name");

  if (error || !data) return [];
  return data as unknown as Array<{ id: string; name: string; category: string }>;
}

// ─── Get my selected interest IDs ─────────────────────────────────────────────

export async function getMyInterestIds(): Promise<string[]> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await client
    .from("user_interests")
    .select("interest_id")
    .eq("profile_id", user.id);

  return (data ?? []).map((row: { interest_id: string }) => row.interest_id);
}

// ─── Get my current profile values (for prefill) ──────────────────────────────

export type MyProfile = {
  institution_id: string;
  department_id: string | null;
  level: number | null;
  gender: string;
  gender_preference: string;
  connection_type: string;
  bio: string | null;
};

export async function getMyProfile(): Promise<MyProfile | null> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await client
    .from("profiles")
    .select("institution_id, department_id, level, gender, gender_preference, connection_type, bio")
    .eq("id", user.id)
    .maybeSingle();

  return (data as MyProfile | null) ?? null;
}

// ─── Get my settings (for prefill) ───────────────────────────────────────────

export async function getMySettings(): Promise<{
  email_notifications: boolean;
  push_notifications: boolean;
} | null> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await client
    .from("user_settings")
    .select("email_notifications, push_notifications")
    .eq("profile_id", user.id)
    .maybeSingle();

  return (data as { email_notifications: boolean; push_notifications: boolean } | null) ?? null;
}

// ─── Step 1 — personal identity (name, institution, gender) ───────────────────

export async function saveOnboardingStep1(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = onboardingStep1Schema.safeParse({
    displayName:   formData.get("displayName"),
    institutionId: formData.get("institutionId"),
    gender:        formData.get("gender"),
  });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");

  const { supabase, client } = await db();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return fail("Not authenticated.");

  const dateOfBirth = user.user_metadata?.["date_of_birth"] as string | undefined;
  if (!dateOfBirth) return fail("Missing date of birth. Please restart registration.");

  const { error } = await client.from("profiles").upsert({
    id:                user.id,
    institution_id:    parsed.data.institutionId,
    display_name:      formData.get("displayName"),
    date_of_birth:     dateOfBirth,
    gender:            parsed.data.gender,
    gender_preference: "everyone",
    connection_type:   "open",
  }, { onConflict: "id" });

  if (error) return fail(error.message);
  redirect("/onboarding/step-2");
}

// ─── Step 2 — campus details (department, level) ──────────────────────────────

export async function saveOnboardingStep2(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, client } = await db();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return fail("Not authenticated.");

  const updateData: Record<string, unknown> = {};
  const departmentId = formData.get("departmentId")?.toString();
  const level = formData.get("level")?.toString();

  if (departmentId) updateData["department_id"] = departmentId;
  else updateData["department_id"] = null;
  if (level) updateData["level"] = parseInt(level, 10);
  else updateData["level"] = null;

  const { error } = await client
    .from("profiles")
    .update(updateData)
    .eq("id", user.id);

  if (error) return fail(error.message);
  redirect("/onboarding/step-3");
}

// ─── Step 3 — intent (connection type, preference, interests) ─────────────────

export async function saveOnboardingStep3(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const interestIds = formData.getAll("interestIds").map(String);
  const parsed = onboardingStep3Schema.safeParse({
    genderPreference: formData.get("genderPreference"),
    interestIds,
  });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");

  const { supabase, client } = await db();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return fail("Not authenticated.");

  const connectionType = formData.get("connectionType")?.toString();
  if (!connectionType) return fail("Please select a connection type.");

  const { error: profileError } = await client
    .from("profiles")
    .update({
      gender_preference: parsed.data.genderPreference,
      connection_type:    connectionType,
    })
    .eq("id", user.id);
  if (profileError) return fail(profileError.message);

  // Replace interests
  await client.from("user_interests").delete().eq("profile_id", user.id);
  if (parsed.data.interestIds.length > 0) {
    const { error: interestsError } = await client.from("user_interests").insert(
      parsed.data.interestIds.map((id: string) => ({
        profile_id:  user.id,
        interest_id: id,
      })),
    );
    if (interestsError) return fail(interestsError.message);
  }

  redirect("/onboarding/step-4");
}

// ─── Step 4 — bio + communication preferences ─────────────────────────────────

export async function saveOnboardingStep4(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, client } = await db();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return fail("Not authenticated.");

  const bio = formData.get("bio")?.toString() ?? "";
  const emailNotif = formData.get("emailNotifications") === "on";
  const pushNotif = formData.get("pushNotifications") === "on";

  if (bio.length > 300) return fail("Bio must be 300 characters or fewer.");

  const { error: bioError } = await client
    .from("profiles")
    .update({ bio: bio || null })
    .eq("id", user.id);
  if (bioError) return fail(bioError.message);

  const { error: settingsError } = await client
    .from("user_settings")
    .update({
      email_notifications: emailNotif,
      push_notifications:  pushNotif,
    })
    .eq("profile_id", user.id);
  if (settingsError) return fail(settingsError.message);

  redirect("/onboarding/step-5");
}

// ─── Step 5 → 6 (photos page just links forward) ──────────────────────────────

// ─── Update profile (edit page) ───────────────────────────────────────────────

export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, client } = await db();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return fail("Not authenticated.");

  const displayName = formData.get("displayName")?.toString();
  if (!displayName || displayName.length < 2) {
    return fail("Display name must be at least 2 characters.");
  }

  const bio = formData.get("bio")?.toString() ?? "";
  const gender = formData.get("gender")?.toString();
  const genderPref = formData.get("genderPreference")?.toString();
  const connectionType = formData.get("connectionType")?.toString();
  const departmentId = formData.get("departmentId")?.toString();
  const level = formData.get("level")?.toString();
  const interestIds = formData.getAll("interestIds").map(String);

  const updateData: Record<string, unknown> = {
    display_name: displayName,
    bio: bio || null,
  };
  if (gender) updateData["gender"] = gender;
  if (genderPref) updateData["gender_preference"] = genderPref;
  if (connectionType) updateData["connection_type"] = connectionType;
  if (departmentId) updateData["department_id"] = departmentId;
  updateData["level"] = level ? parseInt(level, 10) : null;

  const { error } = await client.from("profiles").update(updateData).eq("id", user.id);
  if (error) return fail(error.message);

  // Interests
  await client.from("user_interests").delete().eq("profile_id", user.id);
  if (interestIds.length > 0) {
    const { error: interestsError } = await client.from("user_interests").insert(
      interestIds.map((id: string) => ({
        profile_id:  user.id,
        interest_id: id,
      })),
    );
    if (interestsError) return fail(interestsError.message);
  }

  return { success: true, error: "", message: "Profile updated." };
}

// ─── Get current user profile (legacy, kept for layout) ───────────────────────

export type ProfileRow = {
  id: string; institution_id: string; display_name: string;
  bio: string | null; date_of_birth: string; gender: string;
  gender_preference: string; connection_type: string;
  department_id: string | null; level: number | null;
  is_verified: boolean; is_active: boolean; is_suspended: boolean;
  onboarding_completed: boolean;
  last_active_at: string | null; created_at: string; updated_at: string;
};

export async function getCurrentProfile(): Promise<ProfileRow | null> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await client
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (data as ProfileRow | null) ?? null;
}
