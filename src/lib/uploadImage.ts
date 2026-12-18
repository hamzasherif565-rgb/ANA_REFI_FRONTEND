import { backend } from "@/integrations/api/client";

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
const MAX_IMAGE_DIMENSION = 1920;
const WEBP_QUALITY = 0.82;
const OPTIMIZABLE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Compress photographic uploads in the browser before sending them to storage.
 * SVGs and animated/unsupported formats are passed through unchanged.
 * Canvas conversion is client-side, so it does not consume hosting CPU/RAM.
 */
async function optimizeListingImage(file: File): Promise<File> {
  if (!OPTIMIZABLE_TYPES.has(file.type)) return file;

  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = "async";
    image.src = imageUrl;
    await image.decode();

    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", WEBP_QUALITY),
    );

    // Keep the original if WebP is unsupported or conversion would increase size.
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\\.[^.]+$/, "") || "listing-image";
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } catch {
    // A failed optimization must never block an otherwise valid upload.
    return file;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export async function uploadListingImage(file: File, userId: string): Promise<string> {
  const optimizedFile = await optimizeListingImage(file);
  const ext = optimizedFile.type === "image/webp"
    ? "webp"
    : optimizedFile.name.split(".").pop() ?? "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await backend.uploads.bucket("listings").upload(path, optimizedFile, {
    contentType: optimizedFile.type || file.type || "image/jpeg",
    upsert: false,
  });
  if (error) throw error;
  const { data, error: signErr } = await backend.uploads
    .bucket("listings")
    .createSignedUrl(path, TEN_YEARS);
  if (signErr || !data) throw signErr ?? new Error("Sign failed");
  return data.signedUrl;
}
