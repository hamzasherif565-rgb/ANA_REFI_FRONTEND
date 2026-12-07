import type { Tables } from "@/integrations/api/types";
import { apiBaseUrl } from "@/integrations/api/client";

type ListingApiRow = Tables<"listings"> & {
  image_urls?: string[] | null;
  average_rating?: number | string | null;
};

export type Listing = {
  id: string;
  kind: "stay" | "experience" | "product";
  title: string;
  title_en: string;
  description: string;
  description_en: string;
  location: string;
  location_en: string;
  price: number;
  unit: "night" | "person" | "item";
  image: string;
  rating: number | null;
  tags: string[];
};

const FALLBACK_IMAGE = "https://www.sfari.com/wp-content/uploads/2022/05/4-59-1024x683.jpg";

export function listingImageUrls(row: {
  images?: string[] | null;
  image_urls?: string[] | null;
}): string[] {
  const images = row.image_urls?.length ? row.image_urls : row.images;
  const backendOrigin = new URL(apiBaseUrl).origin;

  return (images ?? [])
    .filter((url) => typeof url === "string" && url.trim())
    .map((url) => {
      // Accept plain URLs and Markdown-wrapped URLs returned by legacy records.
      const markdownLink = url.trim().match(/^\[[^\]]+\]\((https?:\/\/[^)]+)\)$/i);
      const normalizedUrl = markdownLink?.[1] ?? url.trim();

      if (/^(https?:)?\/\//i.test(normalizedUrl)) return normalizedUrl;
      const path = normalizedUrl.replace(/^\/+/, "").replace(/^storage\//, "");
      return new URL(`/storage/${path}`, backendOrigin).toString();
    });
}

export function mapListingRow(r: ListingApiRow): Listing {
  const kind = (r.type as Listing["kind"]) ?? "stay";
  return {
    id: r.id,
    kind,
    title: r.title,
    title_en: r.title_en ?? r.title,
    description: r.description ?? "",
    description_en: r.description_en ?? r.description ?? "",
    location: r.location ?? "",
    location_en: r.location ?? "",
    price: Number(r.price),
    unit: kind === "stay" ? "night" : kind === "experience" ? "person" : "item",
    image: listingImageUrls(r)[0] ?? FALLBACK_IMAGE,
    rating: r.average_rating == null ? null : Number(r.average_rating),
    tags: [],
  };
}
