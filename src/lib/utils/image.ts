/**
 * Client-side image processing utilities.
 * Compresses and resizes profile photos before upload to reduce
 * bandwidth and storage usage on mobile connections.
 */

export interface ProcessedImage {
  blob: Blob;
  width: number;
  height: number;
  extension: "webp";
}

export interface ImageValidationOptions {
  maxSizeBytes: number;
  allowedTypes: readonly string[];
}

/**
 * Validate a File against type and size limits.
 * Returns an error message or null when valid.
 */
export function validateImage(
  file: File,
  options: ImageValidationOptions,
): string | null {
  if (!options.allowedTypes.includes(file.type)) {
    return `Unsupported file type: ${file.type || "unknown"}. Please use JPEG, PNG, or WebP.`;
  }
  if (file.size > options.maxSizeBytes) {
    return `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is ${(options.maxSizeBytes / 1024 / 1024).toFixed(0)} MB.`;
  }
  return null;
}

/**
 * Compress and resize an image file using an offscreen canvas.
 * - Resizes the longest edge to maxDimension (default 1080px)
 * - Converts to WebP at the given quality (default 0.85)
 * - Preserves aspect ratio
 */
export async function compressImage(
  file: File,
  maxDimension = 1080,
  quality = 0.85,
): Promise<ProcessedImage> {
  const bitmap = await createImageBitmap(file);

  let { width, height } = bitmap;
  if (width > maxDimension || height > maxDimension) {
    const scale = maxDimension / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode image."))),
      "image/webp",
      quality,
    );
  });

  return { blob, width, height, extension: "webp" };
}

/**
 * Generate a safe storage path for a profile photo.
 * Format: <userId>/<random-uuid>.webp
 */
export function photoStoragePath(userId: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${userId}/${random}.webp`;
}
