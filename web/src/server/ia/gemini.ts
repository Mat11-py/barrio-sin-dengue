import "server-only";
import { GoogleGenAI } from "@google/genai";
import { getConfig } from "@/server/config";

let cliente: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const cfg = getConfig();
  if (!cfg.geminiListo || !cfg.GEMINI_API_KEY) return null;
  if (cliente) return cliente;
  cliente = new GoogleGenAI({ apiKey: cfg.GEMINI_API_KEY });
  return cliente;
}

export async function pingGemini(): Promise<boolean> {
  const ai = getGeminiClient();
  if (!ai) return false;
  try {
    const cfg = getConfig();
    const modelo = cfg.GEMINI_MODEL || "gemini-2.0-flash";
    const res = await ai.models.generateContent({
      model: modelo,
      contents: "Responde solo: ok",
      config: { maxOutputTokens: 8 },
    });
    return Boolean(res.text);
  } catch {
    return false;
  }
}
