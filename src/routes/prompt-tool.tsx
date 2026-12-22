import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { generateProfessionalPrompt } from "@/lib/prompt-tool.functions";

export const Route = createFileRoute("/prompt-tool")({
  head: () => ({ meta: [{ title: "AI Prompt Tool — ANA Refi" }] }),
  component: PromptTool,
});

const specialties = [
  ["general", "عام", "General"],
  ["writing", "الكتابة", "Writing"],
  ["marketing", "التسويق", "Marketing"],
  ["education", "التعليم", "Education"],
  ["design", "التصميم", "Design"],
  ["development", "التطوير", "Development"],
] as const;

function PromptTool() {
  const { locale } = useI18n();
  const ar = locale === "ar";
  const generate = useServerFn(generateProfessionalPrompt);
  const [idea, setIdea] = useState("");
  const [specialty, setSpecialty] = useState<(typeof specialties)[number][0]>("general");
  const [language, setLanguage] = useState<"ar" | "en">(locale);
  const [prompt, setPrompt] = useState("");
  const mutation = useMutation({
    mutationFn: () => generate({ data: { idea, specialty, language } }),
    onSuccess: (result) => setPrompt(result.prompt),
    onError: () => toast.error(ar ? "تعذر توليد البرومبت. تحقق من إعداد خدمة الذكاء الاصطناعي وحاول مجددًا." : "Could not generate the prompt. Check AI service configuration and try again."),
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success(ar ? "تم النسخ" : "Copied");
    } catch {
      toast.error(ar ? "تعذر النسخ" : "Could not copy");
    }
  }
  return <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
    <header>
      <Sparkles className="mb-3 h-8 w-8 text-primary" />
      <h1 className="text-3xl font-black">{ar ? "أداة كتابة البرومبت بالذكاء الاصطناعي" : "AI Prompt Tool"}</h1>
      <p className="mt-2 text-muted-foreground">{ar ? "اكتب فكرتك وحوّلها إلى برومبت احترافي متخصص." : "Turn your idea into a professional, specialized prompt."}</p>
    </header>
    <form className="space-y-4 rounded-2xl border border-border bg-card p-5" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
      <div className="space-y-2"><Label htmlFor="idea">{ar ? "فكرتك" : "Your idea"}</Label>
        <Textarea id="idea" required minLength={10} maxLength={4000} rows={5} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder={ar ? "صف ما تريد إنجازه والتفاصيل المهمة" : "Describe what you want to achieve and any important details"} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="specialty">{ar ? "التخصص" : "Specialty"}</Label>
          <select id="specialty" className="h-10 w-full rounded-md border border-input bg-background px-3" value={specialty} onChange={(e) => setSpecialty(e.target.value as typeof specialty)}>
            {specialties.map(([value, arabic, english]) => <option key={value} value={value}>{ar ? arabic : english}</option>)}
          </select>
        </div>
        <div className="space-y-2"><Label htmlFor="language">{ar ? "لغة النتيجة" : "Output language"}</Label>
          <select id="language" className="h-10 w-full rounded-md border border-input bg-background px-3" value={language} onChange={(e) => setLanguage(e.target.value as "ar" | "en")}>
            <option value="ar">العربية</option><option value="en">English</option>
          </select>
        </div>
      </div>
      <Button type="submit" disabled={mutation.isPending || idea.trim().length < 10}><Sparkles className="me-2 h-4 w-4" />{mutation.isPending ? (ar ? "جارٍ التوليد" : "Generating") : (ar ? "توليد البرومبت" : "Generate prompt")}</Button>
    </form>
    {prompt && <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
      <h2 className="text-xl font-bold">{ar ? "البرومبت الناتج" : "Generated prompt"}</h2>
      <Textarea aria-label={ar ? "تعديل البرومبت" : "Edit prompt"} rows={12} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
      <Button variant="outline" onClick={() => void copy()}><Copy className="me-2 h-4 w-4" />{ar ? "نسخ" : "Copy"}</Button>
    </section>}
  </main>;
}
