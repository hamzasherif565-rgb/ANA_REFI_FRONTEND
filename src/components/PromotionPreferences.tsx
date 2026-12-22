import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/integrations/api/client";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";

type Preferences = { enabled: boolean; categories: string[]; available_categories: string[] };

export function PromotionPreferences({ userId }: { userId: string }) {
  const { locale } = useI18n();
  const ar = locale === "ar";
  const query = useQuery({
    queryKey: ["promotion-preferences", userId],
    queryFn: () => api.get<{ data: Preferences }>("/promotion-preferences").then((r) => r.data),
  });
  const [enabled, setEnabled] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (query.data) {
      setEnabled(query.data.enabled);
      setCategories(query.data.categories);
    }
  }, [query.data]);

  async function save() {
    setSaving(true);
    try {
      await api.put("/promotion-preferences", { enabled, categories: enabled ? categories : [] });
      await query.refetch();
      toast.success(ar ? "تم حفظ تفضيلات العروض" : "Promotion preferences saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-card">
      <h2 className="text-lg font-black">{ar ? "رسائل العروض" : "Promotional emails"}</h2>
      {query.isLoading && <p>{ar ? "جارٍ التحميل…" : "Loading…"}</p>}
      {query.isError && <Button variant="outline" onClick={() => void query.refetch()}>{ar ? "إعادة المحاولة" : "Retry"}</Button>}
      {query.data && (
        <div className="mt-3 space-y-3">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            {ar ? "أوافق على استلام عروض المنتجات عبر البريد" : "I agree to receive product promotions by email"}
          </label>
          {enabled && (
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm text-muted-foreground">
                {ar ? "اختر الفئات التي تهمك" : "Select the categories you are interested in"}
              </legend>
              {query.data.available_categories.map((category) => (
                <label key={category} className="flex items-center gap-2">
                  <input type="checkbox" checked={categories.includes(category)} onChange={(e) =>
                    setCategories((old) => e.target.checked ? [...old, category] : old.filter((c) => c !== category))} />
                  {category}
                </label>
              ))}
            </fieldset>
          )}
          <Button type="button" disabled={saving || (enabled && !categories.length)} onClick={() => void save()}>
            {ar ? "حفظ تفضيلات العروض" : "Save email preferences"}
          </Button>
        </div>
      )}
    </section>
  );
}
