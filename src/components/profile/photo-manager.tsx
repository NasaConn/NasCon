"use client";

import React, { useActionState, useCallback, useEffect, useState, useTransition } from "react";
import { Camera, Star, Trash2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  recordPhoto,
  deletePhoto,
  setPrimaryPhoto,
  reorderPhotos,
  getMyPhotos,
  type PhotoRow,
} from "@/actions/photos";
import {
  validateImage,
  compressImage,
  photoStoragePath,
} from "@/lib/utils/image";
import {
  MAX_PROFILE_PHOTOS,
  MAX_PHOTO_SIZE_BYTES,
  ALLOWED_PHOTO_TYPES,
  PROFILE_PHOTOS_BUCKET,
} from "@/lib/config";
import { cn } from "@/lib/utils/cn";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

export function PhotoManager({ onChange }: { onChange?: () => void }) {
  const [photos, setPhotos] = useState<PhotoRow[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [reloading, startTransition] = useTransition();
  const [, _recordAction] = useActionState(recordPhoto, initialState);

  // Load photos on mount
  const loadPhotos = useCallback(async () => {
    const rows = await getMyPhotos();
    setPhotos(rows);

    // Generate signed URLs via the browser client
    if (rows.length === 0) {
      setSignedUrls({});
      return;
    }
    const supabase = createClient();
    const entries = await Promise.all(
      rows.map(async (row) => {
        const { data } = await supabase.storage
          .from(PROFILE_PHOTOS_BUCKET)
          .createSignedUrl(row.storage_path, 3600);
        return [row.id, data?.signedUrl ?? ""] as const;
      }),
    );
    setSignedUrls(Object.fromEntries(entries));
    onChange?.();
  }, [onChange]);

  // Load photos on mount — deferred via timeout so setState
  // is not called synchronously inside the effect body
  useEffect(() => {
    const t = setTimeout(loadPhotos, 0);
    return () => clearTimeout(t);
  }, [loadPhotos]);

  // ── Upload handler ───────────────────────────────────────────────────────
  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remaining = MAX_PROFILE_PHOTOS - photos.length;
    if (remaining <= 0) {
      toast.error(`You can upload at most ${MAX_PROFILE_PHOTOS} photos.`);
      return;
    }

    const list = Array.from(files).slice(0, remaining);
    setUploading(true);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated.");

      for (const file of list) {
        // Validate
        const validationError = validateImage(file, {
          maxSizeBytes: MAX_PHOTO_SIZE_BYTES,
          allowedTypes: ALLOWED_PHOTO_TYPES,
        });
        if (validationError) {
          toast.error(validationError);
          continue;
        }

        // Compress
        const { blob } = await compressImage(file);
        const path = photoStoragePath(user.id);

        // Upload to storage
        const { error: uploadError } = await supabase.storage
          .from(PROFILE_PHOTOS_BUCKET)
          .upload(path, blob, { contentType: "image/webp", upsert: false });

        if (uploadError) {
          toast.error(`Upload failed: ${uploadError.message}`);
          continue;
        }

        // Record in DB via server action (FormData — direct call)
        const fd = new FormData();
        fd.set("storagePath", path);
        const result = await recordPhoto(initialState, fd);
        if (!result.success) {
          // Clean up orphaned storage object
          await supabase.storage.from(PROFILE_PHOTOS_BUCKET).remove([path]);
          toast.error(result.error);
          continue;
        }
      }

      // Reload
      startTransition(() => {
        loadPhotos();
      });
      toast.success("Photo uploaded.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong during upload.",
      );
    } finally {
      setUploading(false);
    }
  };

  // ── Delete handler ────────────────────────────────────────────────────────
  const handleDelete = async (photoId: string) => {
    const fd = new FormData();
    fd.set("photoId", photoId);
    const result = await deletePhoto(initialState, fd);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    startTransition(() => loadPhotos());
    toast.success("Photo deleted.");
  };

  // ── Set primary ───────────────────────────────────────────────────────────
  const handleSetPrimary = async (photoId: string) => {
    const fd = new FormData();
    fd.set("photoId", photoId);
    const result = await setPrimaryPhoto(initialState, fd);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    startTransition(() => loadPhotos());
    toast.success("Primary photo updated.");
  };

  // ── Move photo (reorder) ─────────────────────────────────────────────────
  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    setPhotos(next);

    const fd = new FormData();
    fd.set("order", JSON.stringify(next.map((p) => p.id)));
    const result = await reorderPhotos(initialState, fd);
    if (!result.success) {
      toast.error(result.error);
      loadPhotos();
    }
  };

  const busy = uploading || reloading;

  return (
    <div className="flex flex-col gap-4">
      {/* Upload tile + photo grid */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            className={cn(
              "group relative aspect-square overflow-hidden rounded-[var(--radius-xl)] border",
              photo.is_primary
                ? "border-[var(--border-brand)]"
                : "border-[var(--border)]",
            )}
          >
            {signedUrls[photo.id] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={signedUrls[photo.id]}
                alt={`Photo ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[var(--bg-elevated)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--text-muted)]" />
              </div>
            )}

            {photo.is_primary && (
              <span className="absolute left-1.5 top-1.5 rounded-full bg-[var(--brand)] px-2 py-0.5 text-[9px] font-bold text-white">
                PRIMARY
              </span>
            )}

            {/* Controls */}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-0.5 bg-black/60 p-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label="Move left"
                className="rounded-[var(--radius-sm)] p-1 text-white hover:bg-white/20 disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="flex gap-0.5">
                {!photo.is_primary && (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(photo.id)}
                    aria-label="Set as primary"
                    title="Set as primary"
                    className="rounded-[var(--radius-sm)] p-1 text-white hover:bg-white/20"
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(photo.id)}
                  aria-label="Delete photo"
                  title="Delete"
                  className="rounded-[var(--radius-sm)] p-1 text-white hover:bg-[var(--color-error)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === photos.length - 1}
                aria-label="Move right"
                className="rounded-[var(--radius-sm)] p-1 text-white hover:bg-white/20 disabled:opacity-30"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Upload tile */}
        {photos.length < MAX_PROFILE_PHOTOS && (
          <label
            className={cn(
              "flex aspect-square cursor-pointer flex-col items-center justify-center gap-2",
              "rounded-[var(--radius-xl)] border-2 border-dashed border-[var(--border)]",
              "bg-[var(--bg-elevated)] text-[var(--text-muted)]",
              "transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)]",
              busy && "pointer-events-none opacity-50",
            )}
          >
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <Camera className="h-6 w-6" aria-hidden="true" />
                <span className="text-[10px] font-medium text-center px-2">
                  Add photo
                </span>
              </>
            )}
            <input
              type="file"
              accept={ALLOWED_PHOTO_TYPES.join(",")}
              multiple
              className="sr-only"
              onChange={(e) => {
                handleUpload(e.target.files);
                e.target.value = "";
              }}
              disabled={busy}
            />
          </label>
        )}
      </div>

      <p className="text-xs text-[var(--text-muted)]">
        {photos.length}/{MAX_PROFILE_PHOTOS} photos. First photo becomes your primary.
        Hover a photo for controls. JPEG, PNG, or WebP up to 5 MB.
      </p>
    </div>
  );
}
