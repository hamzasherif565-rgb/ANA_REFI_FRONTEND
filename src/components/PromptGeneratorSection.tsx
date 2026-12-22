import { useState, type FormEvent } from "react";
import { Check, Clipboard, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";

function buildPrompt(idea: string, arabic: boolean) {
  if (arabic) {
    return `أنت خبير متمرس في التخطيط والتنفيذ. ساعدني في تحويل الفكرة التالية إلى نتيجة عملية وعالية الجودة:\n\nالفكرة أو الهدف:\n${idea}\n\nقدّم إجابة واضحة ومنظمة تتضمن:\n1. ملخصًا موجزًا للهدف والنتيجة المطلوبة.\n2. خطة تنفيذ عملية خطوة بخطوة، مرتبة حسب الأولوية.\n3. الموارد والأدوات والمهارات اللازمة، مع بدائل مناسبة عند الحاجة.\n4. جدولًا زمنيًا واقعيًا ومراحل قابلة للقياس.\n5. التحديات والمخاطر المحتملة وطرق التعامل معها.\n6. أمثلة أو قوالب قابلة للاستخدام إذا كانت مفيدة.\n\nاستخدم لغة مهنية ومباشرة، واذكر افتراضاتك بوضوح. إذا كانت هناك معلومات أساسية ناقصة، اطرح أسئلة توضيحية قصيرة قبل وضع الخطة. تجنب النصائح العامة، واجعل التوصيات محددة وقابلة للتطبيق.`;
  }

  return `Act as an experienced strategist and practitioner. Help me turn the following idea into a practical, high-quality outcome:\n\nIdea or goal:\n${idea}\n\nProvide a clear, well-structured response that includes:\n1. A concise summary of the objective and desired outcome.\n2. A prioritized, step-by-step implementation plan.\n3. The resources, tools, and skills needed, with suitable alternatives where helpful.\n4. A realistic timeline with measurable milestones.\n5. Likely challenges or risks and practical ways to address them.\n6. Examples or reusable templates where they would be useful.\n\nUse professional, direct language and state your assumptions clearly. If essential information is missing, ask a few concise clarifying questions before making the plan. Avoid generic advice and make every recommendation specific and actionable.`;
}

export function PromptGeneratorSection() {
  const { locale } = useI18n();
  const ar = locale === "ar";
  const [idea, setIdea] = useState("");
  const [prompt, setPrompt] = useState("");
  const [copied, setCopied] = useState(false);

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedIdea = idea.trim();
    if (!trimmedIdea) return;
    setPrompt(buildPrompt(trimmedIdea, ar));
    setCopied(false);
  }

  async function copyPrompt() {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      toast.success(ar ? "تم نسخ البرومبت" : "Prompt copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(ar ? "تعذر النسخ. حاول مرة أخرى." : "Could not copy. Please try again.");
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14" aria-labelledby="prompt-generator-title">
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:p-10">
          <div className="flex flex-col justify-center">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-soft">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-primary">{ar ? "أداة ذكية" : "A smarter starting point"}</p>
            <h2 id="prompt-generator-title" className="mt-2 text-2xl font-black text-foreground sm:text-3xl">
              {ar ? "من فكرة بسيطة إلى برومبت احترافي" : "Turn your idea into a professional prompt"}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
              {ar
                ? "اكتب ما تريد إنجازه، واحصل على برومبت مفصل يساعدك على الوصول إلى إجابة عملية وواضحة من أدوات الذكاء الاصطناعي."
                : "Describe what you want to do and get a detailed prompt designed to help AI tools give you a clear, actionable response."}
            </p>
          </div>

          <div className="rounded-2xl bg-muted/50 p-4 sm:p-5">
            <form onSubmit={generate}>
              <label htmlFor="prompt-idea" className="mb-2 block text-sm font-bold text-foreground">
                {ar ? "ما الفكرة أو المهمة التي تريد العمل عليها؟" : "What idea or task would you like help with?"}
              </label>
              <Textarea
                id="prompt-idea"
                value={idea}
                onChange={(event) => setIdea(event.target.value)}
                placeholder={ar ? "مثال: أريد تخطيط ورشة فخار للسياح في قريتي..." : "Example: I want to plan a pottery workshop for visitors in my village…"}
                minLength={3}
                maxLength={2000}
                required
                className="min-h-28 resize-y rounded-xl bg-background"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground" aria-live="polite">{idea.length}/2000</span>
                <Button type="submit" disabled={idea.trim().length < 3} className="rounded-xl">
                  <Sparkles className="me-2 h-4 w-4" aria-hidden="true" />
                  {ar ? "أنشئ البرومبت" : "Generate Prompt"}
                </Button>
              </div>
            </form>

            {prompt && (
              <div className="mt-5 border-t border-border pt-5" aria-live="polite">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-foreground">{ar ? "البرومبت الجاهز" : "Your generated prompt"}</h3>
                  <Button type="button" variant="outline" size="sm" onClick={() => void copyPrompt()} className="rounded-lg">
                    {copied ? <Check className="me-2 h-4 w-4" /> : <Clipboard className="me-2 h-4 w-4" />}
                    {copied ? (ar ? "تم النسخ" : "Copied") : ar ? "نسخ البرومبت" : "Copy prompt"}
                  </Button>
                </div>
                <pre dir={ar ? "rtl" : "ltr"} className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-background p-4 text-start font-sans text-sm leading-6 text-foreground">
                  {prompt}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
