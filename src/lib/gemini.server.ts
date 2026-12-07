import { z } from "zod";

export const geminiModel = "gemini-3.5-flash-lite";
export const geminiMissingKey =
  "Gemini की मुफ्त API कुंजी अभी नहीं जोड़ी गई है। खाते के मालिक को Google AI Studio की कुंजी सुरक्षित रूप से जोड़नी होगी।";
export class GeminiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
const resultSchema = z.object({
  candidates: z
    .array(
      z.object({
        content: z.object({ parts: z.array(z.object({ text: z.string().optional() })) }).optional(),
        finishReason: z.string().optional(),
      }),
    )
    .optional(),
});
export async function geminiReply(options: {
  key: string | undefined;
  instructions: string;
  messages: { role: "user" | "assistant"; text: string }[];
  signal: AbortSignal;
}) {
  if (!options.key) throw new GeminiError(geminiMissingKey, 503);
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": options.key },
      signal: options.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: options.instructions }] },
        contents: options.messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.text }],
        })),
        generationConfig: { maxOutputTokens: 2048, temperature: 0.75 },
      }),
    },
  );
  if (!response.ok) {
    const status = response.status;
    throw new GeminiError(
      status === 429
        ? "Gemini की मुफ्त सीमा अभी पूरी है। कुछ समय बाद फिर कोशिश करें; किसी शुल्क सेवा पर नहीं बदला गया है।"
        : status === 400 || status === 401 || status === 403
          ? "Gemini की कुंजी या मुफ्त खाते की अनुमति सही नहीं है। खाते के मालिक को Google AI Studio में जाँच करनी होगी।"
          : status === 402
            ? "Gemini ने भुगतान-संबंधी रोक बताई है। कोई शुल्क सेवा चालू नहीं की गई है।"
            : "Gemini अभी उत्तर नहीं दे सकी। आपका संदेश सुरक्षित है; फिर कोशिश करें।",
      status === 429 || status === 402 ? status : 503,
    );
  }
  const parsed = resultSchema.safeParse(await response.json());
  const candidate = parsed.success ? parsed.data.candidates?.[0] : undefined;
  const text = candidate?.content?.parts
    .map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text || (candidate?.finishReason && candidate.finishReason !== "STOP"))
    throw new GeminiError("Gemini का उत्तर पूरा नहीं मिला। सवाल छोटा करके फिर कोशिश करें।", 503);
  return text;
}
