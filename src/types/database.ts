/**
 * NasCon database types — hand-written to match migration schema.
 *
 * All Insert/Update types are defined as flat inline objects (no
 * self-referential Omit<Database[...]>) to avoid TypeScript resolving
 * them to `never` via circular type inference.
 *
 * Replace with generated types once a Supabase project is fully provisioned:
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

// ─── Enums ────────────────────────────────────────────────────────────────────

export type GenderType           = "male" | "female" | "prefer_not_to_say";
export type GenderPreferenceType = "male" | "female" | "everyone";
export type ConnectionType       = "romantic" | "friendship" | "study" | "open";
export type VisibilityType       = "everyone" | "matches_only" | "hidden";
export type VerificationStatus   = "pending" | "passed" | "failed" | "expired";
export type ReportStatus         = "open" | "reviewed" | "resolved";
export type ReportReason         = "inappropriate" | "harassment" | "fake" | "spam" | "other";
export type NotificationType     = "match" | "message" | "like" | "system";
export type AdminRole            = "admin" | "moderator";

// ─── Database ─────────────────────────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {

      institutions: {
        Row: {
          id:          string;
          name:        string;
          short_name:  string | null;
          slug:        string;
          city:        string;
          state:       string;
          logo_url:    string | null;
          website_url: string | null;
          is_active:   boolean;
          created_at:  string;
          updated_at:  string;
        };
        Insert: {
          id?:         string;
          name:        string;
          short_name?: string | null;
          slug:        string;
          city:        string;
          state?:      string;
          logo_url?:   string | null;
          website_url?:string | null;
          is_active?:  boolean;
        };
        Update: {
          name?:        string;
          short_name?:  string | null;
          slug?:        string;
          city?:        string;
          state?:       string;
          logo_url?:    string | null;
          website_url?: string | null;
          is_active?:   boolean;
        };
      };

      departments: {
        Row: {
          id:             string;
          institution_id: string;
          name:           string;
          is_active:      boolean;
          created_at:     string;
        };
        Insert: {
          id?:            string;
          institution_id: string;
          name:           string;
          is_active?:     boolean;
        };
        Update: {
          name?:      string;
          is_active?: boolean;
        };
      };

      profiles: {
        Row: {
          id:                string;
          institution_id:    string;
          display_name:      string;
          bio:               string | null;
          date_of_birth:     string;
          gender:            GenderType;
          gender_preference: GenderPreferenceType;
          connection_type:   ConnectionType;
          department_id:     string | null;
          level:             number | null;
          is_verified:       boolean;
          is_active:         boolean;
          is_suspended:      boolean;
          is_banned:         boolean;
          ban_reason:        string | null;
          suspension_reason: string | null;
          onboarding_completed: boolean;
          last_active_at:    string | null;
          created_at:        string;
          updated_at:        string;
        };
        Insert: {
          id:                 string;
          institution_id:     string;
          display_name:       string;
          bio?:               string | null;
          date_of_birth:      string;
          gender:             GenderType;
          gender_preference?: GenderPreferenceType;
          connection_type?:   ConnectionType;
          department_id?:     string | null;
          level?:             number | null;
          is_verified?:       boolean;
          is_active?:         boolean;
          is_suspended?:      boolean;
          onboarding_completed?: boolean;
          last_active_at?:    string | null;
        };
        Update: {
          institution_id?:    string;
          display_name?:      string;
          bio?:               string | null;
          date_of_birth?:     string;
          gender?:            GenderType;
          gender_preference?: GenderPreferenceType;
          connection_type?:   ConnectionType;
          department_id?:     string | null;
          level?:             number | null;
          is_active?:         boolean;
          onboarding_completed?: boolean;
          last_active_at?:    string | null;
        };
      };

      user_settings: {
        Row: {
          profile_id:          string;
          show_in_discover:    boolean;
          profile_visibility:  VisibilityType;
          push_notifications:  boolean;
          email_notifications: boolean;
          updated_at:          string;
        };
        Insert: {
          profile_id:           string;
          show_in_discover?:    boolean;
          profile_visibility?:  VisibilityType;
          push_notifications?:  boolean;
          email_notifications?: boolean;
        };
        Update: {
          show_in_discover?:    boolean;
          profile_visibility?:  VisibilityType;
          push_notifications?:  boolean;
          email_notifications?: boolean;
        };
      };

      interests: {
        Row: {
          id:        string;
          name:      string;
          category:  string;
          is_active: boolean;
        };
        Insert: {
          id?:       string;
          name:      string;
          category:  string;
          is_active?: boolean;
        };
        Update: {
          name?:      string;
          category?:  string;
          is_active?: boolean;
        };
      };

      user_interests: {
        Row: {
          profile_id:  string;
          interest_id: string;
        };
        Insert: {
          profile_id:  string;
          interest_id: string;
        };
        Update: never;
      };

      profile_photos: {
        Row: {
          id:            string;
          profile_id:    string;
          storage_path:  string;
          is_primary:    boolean;
          display_order: number;
          created_at:    string;
        };
        Insert: {
          id?:           string;
          profile_id:    string;
          storage_path:  string;
          is_primary?:   boolean;
          display_order?: number;
        };
        Update: {
          storage_path?:  string;
          is_primary?:    boolean;
          display_order?: number;
        };
      };

      face_verifications: {
        Row: {
          id:          string;
          profile_id:  string;
          provider:    string;
          job_id:      string;
          status:      VerificationStatus;
          verified_at: string | null;
          expires_at:  string | null;
          created_at:  string;
          updated_at:  string;
        };
        Insert: {
          id?:         string;
          profile_id:  string;
          provider?:   string;
          job_id:      string;
          status?:     VerificationStatus;
          verified_at?: string | null;
          expires_at?:  string | null;
        };
        Update: {
          status?:      VerificationStatus;
          verified_at?: string | null;
          expires_at?:  string | null;
        };
      };

      likes: {
        Row: {
          id:         string;
          liker_id:   string;
          liked_id:   string;
          created_at: string;
        };
        Insert: {
          id?:      string;
          liker_id: string;
          liked_id: string;
        };
        Update: never;
      };

      matches: {
        Row: {
          id:            string;
          profile_a_id:  string;
          profile_b_id:  string;
          matched_at:    string;
          is_active:     boolean;
          unmatched_by:  string | null;
        };
        Insert: {
          id?:           string;
          profile_a_id:  string;
          profile_b_id:  string;
          is_active?:    boolean;
          unmatched_by?: string | null;
        };
        Update: {
          is_active?:    boolean;
          unmatched_by?: string | null;
        };
      };

      message_threads: {
        Row: {
          id:              string;
          match_id:        string;
          created_at:      string;
          last_message_at: string | null;
        };
        Insert: {
          id?:              string;
          match_id:         string;
          last_message_at?: string | null;
        };
        Update: {
          last_message_at?: string | null;
        };
      };

      messages: {
        Row: {
          id:        string;
          thread_id: string;
          sender_id: string;
          content:   string;
          is_read:   boolean;
          sent_at:   string;
        };
        Insert: {
          id?:       string;
          thread_id: string;
          sender_id: string;
          content:   string;
        };
        Update: {
          is_read?: boolean;
        };
      };

      blocks: {
        Row: {
          blocker_id: string;
          blocked_id: string;
          created_at: string;
        };
        Insert: {
          blocker_id: string;
          blocked_id: string;
        };
        Update: never;
      };

      reports: {
        Row: {
          id:          string;
          reporter_id: string;
          reported_id: string;
          reason:      ReportReason;
          description: string | null;
          status:      ReportStatus;
          created_at:  string;
          reviewed_by: string | null;
          reviewed_at: string | null;
          target_type: string;
          target_ref:  string | null;
          content_snapshot: string | null;
          action_taken: string | null;
          resolution_notes: string | null;
        };
        Insert: {
          id?:          string;
          reporter_id:  string;
          reported_id:  string;
          reason:       ReportReason;
          description?: string | null;
          target_type:  string;
          target_ref?:  string | null;
          content_snapshot?: string | null;
        };
        Update: {
          status?:      ReportStatus;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          action_taken?: string | null;
          resolution_notes?: string | null;
        };
      };

      notifications: {
        Row: {
          id:         string;
          profile_id: string;
          type:       NotificationType;
          payload:    Json;
          is_read:    boolean;
          created_at: string;
        };
        Insert: {
          id?:        string;
          profile_id: string;
          type:       NotificationType;
          payload?:   Json;
        };
        Update: {
          is_read?: boolean;
        };
      };

      admin_roles: {
        Row: {
          profile_id: string;
          role:       AdminRole;
          granted_by: string;
          granted_at: string;
        };
        Insert: {
          profile_id: string;
          role:       AdminRole;
          granted_by: string;
        };
        Update: never;
      };

      verification_events: {
        Row: {
          id:              string;
          verification_id: string;
          profile_id:      string;
          event_type:      string;
          actor:           string;
          detail:          Json;
          created_at:      string;
        };
        Insert: {
          id?:             string;
          verification_id: string;
          profile_id:      string;
          event_type:      string;
          actor?:          string;
          detail?:         Json;
        };
        Update: never;
      };

      processed_webhooks: {
        Row: {
          id:           string;
          provider:     string;
          processed_at: string;
        };
        Insert: {
          id:       string;
          provider: string;
        };
        Update: never;
      };

      moderation_logs: {
        Row: {
          id:               string;
          actor_profile_id: string;
          action:           string;
          target_type:       string;
          target_id:        string;
          target_profile_id: string | null;
          notes:             string | null;
          created_at:        string;
        };
        Insert: {
          id?:              string;
          actor_profile_id: string;
          action:           string;
          target_type:      string;
          target_id:        string;
          target_profile_id?: string | null;
          notes?:           string | null;
        };
        Update: never;
      };

      account_appeals: {
        Row: {
          id:              string;
          profile_id:      string;
          appeal_type:     string;
          message:         string;
          status:          string;
          resolved_by:     string | null;
          resolved_at:     string | null;
          resolution_note: string | null;
          created_at:      string;
        };
        Insert: {
          id?:             string;
          profile_id:     string;
          appeal_type:    string;
          message:        string;
        };
        Update: {
          status?:          string;
          resolved_by?:    string | null;
          resolved_at?:     string | null;
          resolution_note?: string | null;
        };
      };

    };

    Views:     Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      gender_type:            GenderType;
      gender_preference_type: GenderPreferenceType;
      connection_type:        ConnectionType;
      visibility_type:        VisibilityType;
      verification_status:    VerificationStatus;
      report_status:          ReportStatus;
      report_reason:          ReportReason;
      notification_type:      NotificationType;
      admin_role:             AdminRole;
    };
  };
}
