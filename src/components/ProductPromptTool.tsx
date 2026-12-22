import { useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";

type ProductPromptToolProps = {
  title: string;
  titleEn: string;
  description: string;
  category: string;
  location: string;
};

function createProductPrompt(product: ProductPromptToolProps, arabic: boolean): string {
  const details = arabic
    ? [
        `اسم المنتج: ${product.title.trim() || "غير محدد بعد"}`,
        `الاسم بالإنجليزية: ${product.titleEn.trim() || "غير محدد"}`,
        `الفئة: ${product.category.trim() || "غير محددة"}`,
        `الموقع: ${product.location.trim() || "غير محدد"}`,
        `الوصف الحالي: ${product.description.trim() || "لا يوجد وصف بعد"}`,
      ]
    : [
        `Product name: ${product.title.trim() || "Not entered yet"}`,
        `English name: ${product.titleEn.trim() || "Not provided"}`,
        `Category: ${product.category.trim() || "Not selected"}`,
        `Location: ${product.location.trim() || "Not provided"}`,
        `Current description: ${product.description.trim() || "No description yet"}`,
      ];

  if (arabic) {
    return `أنت كاتب محتوى محترف للمنتجات المحلية والحرفية في منصة ANA Refi. اكتب وصفًا واضحًا وجذابًا لهذا المنتج اعتمادًا على المعلومات المتاحة فقط. لا تخترع مكونات أو شهادات أو طرق تصنيع أو فوائد أو تفاصيل غير مذكورة. إذا كانت هناك معلومات مهمة ناقصة، اذكر أسئلة قصيرة لاستكمالها.\n\nمعلومات المنتج:\n${details.join("\n")}\n\nقدّم اسمًا مناسبًا، ووصفًا موجزًا للمتجر، ونقاطًا لأبرز التفاصيل المؤكدة، وكلمات مفتاحية مناسبة. استخدم لغة عربية طبيعية ومهنية.`;
  }

  return `You are a professional product copywriter for ANA Refi, a marketplace for local and handcrafted goods. Write clear, appealing product listing copy using only the information provided. Do not invent ingredients, certifications, production methods, benefits, or other details. If important information is missing, list a few concise questions to clarify it.\n\nProduct details:\n${details.join("\n")}\n\nProvide a suitable product title, a concise storefront description, a few highlights based only on confirmed details, and relevant search keywords. Use natural, professional English.`;
}

export function ProductPromptTool(props: ProductPromptToolProps) {
  const { locale } = useI18n();
  const arabic = locale === "ar";
  const [copied, setCopied] = useState(false);
  const prompt = createProductPrompt(props, arabic);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      toast.success(arabic ? "تم نسخ البرومبت" : "Prompt copied to clipboard");
    } catch {
      toast.error(arabic ? "تعذر نسخ البرومبت" : "Could not copy the prompt");
    }
  }

  return (
    <Dialog onOpenChange={() => setCopied(false)}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="rounded-xl">
          <Sparkles className="me-2 h-4 w-4" aria-hidden="true" />
          {arabic ? "أداة البرومبت للمنتج" : "AI Prompt Tool"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{arabic ? "برومبت وصف المنتج" : "Product description prompt"}</DialogTitle>
          <DialogDescription>
            {arabic
              ? "يتضمن هذا البرومبت بيانات المنتج الحالية من النموذج، ويمكنك نسخه واستخدامه في أداة ذكاء اصطناعي."
              : "This prompt uses the current product draft details. Copy it into an AI tool to create listing copy."}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          readOnly
          value={prompt}
          dir={arabic ? "rtl" : "ltr"}
          aria-label={arabic ? "برومبت المنتج" : "Product prompt"}
          className="min-h-64 resize-y rounded-xl text-start leading-6"
        />
        <div className="flex justify-end">
          <Button type="button" onClick={() => void copyPrompt()} className="rounded-xl">
            {copied ? (
              <Check className="me-2 h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="me-2 h-4 w-4" aria-hidden="true" />
            )}
            {copied ? (arabic ? "تم النسخ" : "Copied") : arabic ? "نسخ البرومبت" : "Copy prompt"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
