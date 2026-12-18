import { useState, useRef } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { uploadListingImage } from "@/lib/uploadImage";
import { useI18n } from "@/lib/i18n";

export function ImageUploader({
  value,
  onChange,
  userId,
  max = 6,
  min = 1,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  userId: string;
  max?: number;
  min?: number;
}) {
  const { locale } = useI18n();
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const room = Math.max(0, max - value.length);
    const list = Array.from(files).slice(0, room);
    if (list.length < files.length) toast.error(`You can add up to ${max} images.`);
    if (!list.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      const results = await Promise.allSettled(
        list.map((file) => uploadListingImage(file, userId)),
      );
      for (const result of results) {
        if (result.status === "fulfilled") urls.push(result.value);
        else
          toast.error(
            result.reason instanceof Error ? result.reason.message : "Image upload failed.",
          );
      }
      onChange([...value, ...urls]);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {value.map((url, i) => (
          <div
            key={i}
            className="relative aspect-square overflow-hidden rounded-xl border border-border"
          >
            <img
              src={url}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute top-1 end-1 grid h-6 w-6 place-items-center rounded-full bg-destructive text-destructive-foreground shadow"
              aria-label="remove"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border bg-card text-muted-foreground hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Upload className="h-6 w-6" />
            )}
            <span className="text-xs">{locale === "ar" ? "أضف صورة" : "Add image"}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="mt-2 text-xs text-muted-foreground">
        {locale === "ar" ? `من ${min} إلى ${max} صور` : `Upload ${min}–${max} images`}
      </p>
    </div>
  );
}
