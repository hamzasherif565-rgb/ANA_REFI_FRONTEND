import { api } from "@/integrations/api/client";

const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1920;
const WEBP_QUALITY = 0.82;

type UploadResponse = { data: { path: string; url: string } };

/** Reduce oversized raster images locally; retain transparency through WebP encoding. */
async function optimizeListingImage(file: File): Promise<File> {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) return file;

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
    if (scale === 1 && file.type === "image/webp") return file;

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
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "listing-image";
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } catch {
    // Image optimization is best effort; Laravel still validates the original image.
    return file;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

/** Uploads a public image through Laravel's authenticated multipart endpoint. */
export async function uploadListingImage(file: File, _userId?: string): Promise<string> {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Images must be 10 MB or smaller.");
  }

  const optimizedFile = await optimizeListingImage(file);
  const form = new FormData();
  form.set("file", optimizedFile);
  const response = await api.upload<UploadResponse>("/uploads/listing-images", form);
  if (!response?.data?.path || !response.data.url) {
    throw new Error("The server returned an incomplete image upload response.");
  }
  return response.data.url;
}
