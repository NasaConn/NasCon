"use server";

import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/types/app";

const fail = (error: string): FormState => ({ success: false, error });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function db(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; client: any }> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { supabase, client: supabase as any };
}

// ─── Read current settings ────────────────────────────────────────────────────

export type MySettings = {
  showInDiscover: boolean;
  profileVisibility: "everyone" | "matches_only" | "hidden";
  pushNotifications: boolean;
  emailNotifications: boolean;
};

export async function getMySettings(): Promise<MySettings | null> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await client
    .from("user_settings")
    .select("show_in_discover, profile_visibility, push_notifications, email_notifications")
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!data) {
    // Defaults — a settings row is auto-created on profile insert, but fall
    // back just in case
    return {
      showInDiscover: true,
      profileVisibility: "everyone",
      pushNotifications: true,
      emailNotifications: true,
    };
  }

  const s = data as {
    show_in_discover: boolean;
    profile_visibility: string;
    push_notifications: boolean;
    email_notifications: boolean;
  };

  return {
    showInDiscover: s.show_in_discover,
    profileVisibility:
      s.profile_visibility === "matches_only" || s.profile_visibility === "hidden"
        ? s.profile_visibility
        : "everyone",
    pushNotifications: s.push_notifications,
    emailNotifications: s.email_notifications,
  };
}

// ─── Save privacy settings ────────────────────────────────────────────────────

export async function savePrivacySettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const visibility = formData.get("profileVisibility")?.toString();
  const showInDiscover = formData.get("showInDiscover") === "on";

  if (!visibility || !["everyone", "matches_only", "hidden"].includes(visibility)) {
    return fail("Invalid visibility option.");
  }

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  // Upsert — the row may not exist yet
  const { error } = await client
    .from("user_settings")
    .upsert(
      {
        profile_id:       user.id,
        show_in_discover: showInDiscover,
        profile_visibility: visibility,
      },
      { onConflict: "profile_id" },
    );

  if (error) return fail(error.message);
  return {
    success: true,
    error: "",
    message: showInDiscover
      ? "Privacy settings saved. You appear in discovery."
      : "Discovery paused. Your profile is hidden from the feed — you keep all your matches and conversations.",
  };
}

// ─── Save notification settings ───────────────────────────────────────────────

export async function saveNotificationSettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = formData.get("emailNotifications") === "on";
  const push = formData.get("pushNotifications") === "on";

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  const { error } = await client
    .from("user_settings")
    .upsert(
      {
        profile_id:          user.id,
        email_notifications: email,
        push_notifications:   push,
      },
      { onConflict: "profile_id" },
    );

  if (error) return fail(error.message);
  return { success: true, error: "", message: "Notification settings saved." };
}
