"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/types/app";
import { MAX_PROFILE_PHOTOS } from "@/lib/config";

const fail = (error: string): FormState => ({ success: false, error });

async function db(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; client: SupabaseClientAny }> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { supabase, client: supabase as any };
}

/** Loose Supabase client type — bypasses broken generic inference on stubs */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseClientAny = any;

// ─── Get my photos (paths + meta) ────────────────────────────────────────────

export type PhotoRow = {
  id:            string;
  profile_id:    string;
  storage_path:  string;
  is_primary:    boolean;
  display_order: number;
};

export async function getMyPhotos(): Promise<PhotoRow[]> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await client
    .from("profile_photos")
    .select("id, profile_id, storage_path, is_primary, display_order")
    .eq("profile_id", user.id)
    .order("display_order")
    .order("created_at");

  return (data ?? []) as PhotoRow[];
}

// ─── Record an uploaded photo ────────────────────────────────────────────────

export async function recordPhoto(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const storagePath = formData.get("storagePath")?.toString();
  if (!storagePath) return fail("Missing storage path.");

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  // Enforce the photo limit
  const { data: existing } = await client
    .from("profile_photos")
    .select("id")
    .eq("profile_id", user.id);

  if ((existing ?? []).length >= MAX_PROFILE_PHOTOS) {
    return fail(`You can upload at most ${MAX_PROFILE_PHOTOS} photos.`);
  }

  // Storage path must belong to this user's folder
  if (!storagePath.startsWith(`${user.id}/`)) {
    return fail("Invalid storage path.");
  }

  // First photo becomes primary automatically
  const isPrimary = (existing ?? []).length === 0;

  const { error } = await client.from("profile_photos").insert({
    profile_id:   user.id,
    storage_path: storagePath,
    is_primary:   isPrimary,
    display_order: (existing ?? []).length,
  });

  if (error) return fail(error.message);
  return { success: true, error: "" };
}

// ─── Delete a photo ─────────────────────────────────────────────────────────

export async function deletePhoto(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const photoId = formData.get("photoId")?.toString();
  if (!photoId) return fail("Missing photo ID.");

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  // Fetch the photo — RLS ensures it belongs to the caller
  const { data: photo } = await client
    .from("profile_photos")
    .select("id, storage_path, is_primary, profile_id")
    .eq("id", photoId)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!photo) return fail("Photo not found.");

  // Delete row (RLS: owner delete)
  const { error: rowError } = await client
    .from("profile_photos")
    .delete()
    .eq("id", photoId)
    .eq("profile_id", user.id);

  if (rowError) return fail(rowError.message);

  // Delete the storage object (owner policy)
  await supabase.storage
    .from("profile-photos")
    .remove([photo.storage_path]);

  // If we deleted the primary, promote the first remaining photo
  if (photo.is_primary) {
    const { data: remaining } = await client
      .from("profile_photos")
      .select("id")
      .eq("profile_id", user.id)
      .order("display_order")
      .limit(1);

    const next = (remaining ?? [])[0];
    if (next) {
      await client
        .from("profile_photos")
        .update({ is_primary: true })
        .eq("id", next.id);
    }
  }

  return { success: true, error: "" };
}

// ─── Set primary photo ───────────────────────────────────────────────────────

export async function setPrimaryPhoto(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const photoId = formData.get("photoId")?.toString();
  if (!photoId) return fail("Missing photo ID.");

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  // Verify ownership
  const { data: photo } = await client
    .from("profile_photos")
    .select("id")
    .eq("id", photoId)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!photo) return fail("Photo not found.");

  // Clear current primary, then set the new one
  await client
    .from("profile_photos")
    .update({ is_primary: false })
    .eq("profile_id", user.id)
    .eq("is_primary", true);

  const { error } = await client
    .from("profile_photos")
    .update({ is_primary: true })
    .eq("id", photoId)
    .eq("profile_id", user.id);

  if (error) return fail(error.message);
  return { success: true, error: "" };
}

// ─── Reorder photos ──────────────────────────────────────────────────────────

export async function reorderPhotos(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const orderJson = formData.get("order")?.toString();
  if (!orderJson) return fail("Missing order.");

  let order: string[];
  try {
    order = JSON.parse(orderJson) as string[];
  } catch {
    return fail("Invalid order data.");
  }

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  for (let i = 0; i < order.length; i++) {
    const { error } = await client
      .from("profile_photos")
      .update({ display_order: i })
      .eq("id", order[i])
      .eq("profile_id", user.id);
    if (error) return fail(error.message);
  }

  return { success: true, error: "" };
}

// ─── Complete onboarding ─────────────────────────────────────────────────────

export async function completeOnboarding(): Promise<void> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  await client
    .from("profiles")
    .update({
      onboarding_completed: true,
      last_active_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  redirect("/onboarding/complete");
}

// ─── Get a signed URL for a photo (server-side) ──────────────────────────────

export async function getPhotoSignedUrl(
  storagePath: string,
): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.storage
    .from("profile-photos")
    .createSignedUrl(storagePath, 3600);
  return data?.signedUrl ?? null;
}

// ─── Get everything needed for preview / edit ────────────────────────────────

export type FullProfile = {
  profile: {
    id: string;
    display_name: string;
    bio: string | null;
    gender: string;
    gender_preference: string;
    connection_type: string;
    department_id: string | null;
    level: number | null;
    institution_id: string;
    onboarding_completed: boolean;
  };
  institution: { name: string; short_name: string | null } | null;
  department: { name: string } | null;
  interests: { id: string; name: string }[];
  settings: { email_notifications: boolean; push_notifications: boolean } | null;
};

export async function getFullProfile(): Promise<FullProfile | null> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await client
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return null;

  const [inst, dept, interests, settings] = await Promise.all([
    profile.institution_id
      ? client
          .from("institutions")
          .select("name, short_name")
          .eq("id", profile.institution_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    profile.department_id
      ? client
          .from("departments")
          .select("name")
          .eq("id", profile.department_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    client
      .from("user_interests")
      .select("interest_id, interests(name)")
      .eq("profile_id", user.id),
    client
      .from("user_settings")
      .select("email_notifications, push_notifications")
      .eq("profile_id", user.id)
      .maybeSingle(),
  ]);

  return {
    profile: {
      id:                  profile.id,
      display_name:        profile.display_name,
      bio:                 profile.bio,
      gender:              profile.gender,
      gender_preference:   profile.gender_preference,
      connection_type:     profile.connection_type,
      department_id:       profile.department_id,
      level:               profile.level,
      institution_id:      profile.institution_id,
      onboarding_completed: profile.onboarding_completed ?? false,
    },
    institution: inst?.data ?? null,
    department:  dept?.data ?? null,
    interests: (interests?.data ?? [])
      .filter((row: Record<string, unknown>) => row["interests"])
      .map((row: Record<string, unknown>) => {
        const i = row["interests"] as { name: string };
        return { id: row["interest_id"] as string, name: i.name };
      }),
    settings: settings?.data ?? null,
  };
}
