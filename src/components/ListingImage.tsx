import { useState } from "react";
import { ImageOff } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function ListingImage({ src, alt }: { src?: string | null; alt: string }) {
  return <ImageContent key={src ?? ""} src={src} alt={alt} />;
}

function ImageContent({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  const { locale } = useI18n();
  if (!src || failed) {
    return <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
      <ImageOff className="h-8 w-8" />
      <span className="text-xs">{locale === "ar" ? "الصورة غير متاحة" : "Photo unavailable"}</span>
    </div>;
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)}
    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />;
}
