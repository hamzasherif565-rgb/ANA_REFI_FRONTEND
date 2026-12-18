import { api } from "@/integrations/api/client";

const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

type UploadResponse = { data: { path: string; url: string } };

/** Uploads a public raster image through the authenticated Laravel API. */
export async function uploadListingImage(file: File, _userId?: string): Promise<string> {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Images must be 10 MB or smaller.");
  }

  const form = new FormData();
  form.set("file", file);
  // The API transport adds Authorization and deliberately leaves multipart Content-Type
  // unset so the browser can attach the FormData boundary.
  const response = await api.upload<UploadResponse>("/uploads/listing-images", form);
  if (!response?.data?.path || !response.data.url) {
    throw new Error("The server returned an incomplete image upload response.");
  }
  return response.data.url;
}
