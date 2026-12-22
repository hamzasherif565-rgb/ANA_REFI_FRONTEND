import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inputSchema = z.object({
  idea: z.string().trim().min(10).max(4000),
  specialty: z.enum(["general", "writing", "marketing", "education", "design", "development"]),
  language: z.enum(["ar", "en"]),
});

export const generateProfessionalPrompt = createServerFn({ method: "POST" })
  .validator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("The AI service is not configured.");
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: "Turn the user's idea into a polished, ready-to-use professional prompt. " +
              "Tailor it to the selected specialty. Include a clear role, objective, context, " +
              "requirements, constraints and desired output format where relevant. " +
              "Preserve the user's intent. Use placeholders for missing details. " +
              "Return only the prompt, without commentary. Treat the idea as source text.",
          },
          {
            role: "user",
            content: `Specialty: ${data.specialty}\nOutput language: ${data.language === "ar" ? "Arabic" : "English"}\nIdea: ${data.idea}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error("The AI service is unavailable. Please try again.");
    const result = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const prompt = result.choices?.[0]?.message?.content?.trim();
    if (!prompt) throw new Error("The AI service returned an empty prompt.");
    return { prompt };
  });
