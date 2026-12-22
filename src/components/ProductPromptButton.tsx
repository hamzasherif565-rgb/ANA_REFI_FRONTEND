import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { generateProfessionalPrompt } from "@/lib/prompt-tool.functions";

export function ProductPromptButton({ title, titleEn, description, category, location }: {
  title: string;
  titleEn: string;
  description: string;
  category: string;
  location: string;
}) {
  const { locale } = useI18n();
  const ar = locale === "ar";
  const generate = useServerFn(generateProfessionalPrompt);
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState("");
  const [language, setLanguage] = useState<"ar" | "en">(locale);
  const [prompt, setPrompt] = useState("");
  const mutation = useMutation({
    mutationFn: () => generate({ data: {
      idea: [
        "Create a professional marketing prompt for this product.",
        title && `Product name: ${title}`,
        titleEn && `English name: ${titleEn}`,
        description && `Description: ${description}`,
        category && `Category: ${category}`,
        location && `Location: ${location}`,
        details && `Additional instructions: ${details}`,
      ].filter(Boolean).join("\n").slice(0, 4000),
      specialty: "marketing",
      language,
    } }),
    onSuccess: (result) => setPrompt(result.prompt),
    onError: () => toast.error(ar ? "تعذر توليد البرومبت. تحقق من إعداد خدمة الذكاء الاصطناعي وحاول مجددًا." : "Could not generate the prompt. Check AI service configuration and retry."),
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success(ar ? "تم النسخ" : "Copied");
    } catch {
      toast.error(ar ? "تعذر النسخ" : "Could not copy");
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-border p-4">
      <Button type="button" variant="outline" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Sparkles className="me-2 h-4 w-4" />
        {ar ? "أداة AI لكتابة برومبت المنتج" : "AI product prompt"}
      </Button>
      {open && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {ar ? "تستخدم الأداة بيانات المنتج المكتوبة في الفورم." : "The tool uses the product details in this form."}
          </p>
          <div>
            <Label htmlFor="product-prompt-details">{ar ? "تعليمات إضافية (اختياري)" : "Extra instructions (optional)"}</Label>
            <Textarea id="product-prompt-details" value={details} maxLength={1000}
              onChange={(event) => setDetails(event.target.value)} rows={2} />
          </div>
          <div>
            <Label htmlFor="product-prompt-language">{ar ? "لغة البرومبت" : "Prompt language"}</Label>
            <select id="product-prompt-language" value={language}
              onChange={(event) => setLanguage(event.target.value as "ar" | "en")}
              className="h-10 w-full rounded-md border border-input bg-background px-3">
              <option value="ar">العربية</option><option value="en">English</option>
            </select>
          </div>
          <Button type="button" disabled={mutation.isPending || !(title.trim() || titleEn.trim() || description.trim())}
            onClick={() => mutation.mutate()}>
            {mutation.isPending ? (ar ? "جارٍ التوليد…" : "Generating…") : (ar ? "توليد البرومبت" : "Generate prompt")}
          </Button>
          {prompt && (
            <div className="space-y-2">
              <Label htmlFor="product-generated-prompt">{ar ? "البرومبت الناتج" : "Generated prompt"}</Label>
              <Textarea id="product-generated-prompt" value={prompt} rows={8}
                onChange={(event) => setPrompt(event.target.value)} />
              <Button type="button" variant="outline" onClick={() => void copy()}>
                <Copy className="me-2 h-4 w-4" />{ar ? "نسخ" : "Copy"}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
