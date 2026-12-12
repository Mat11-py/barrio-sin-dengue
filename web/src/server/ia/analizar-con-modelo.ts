import "server-only";
import { getConfig } from "@/server/config";
import { getGeminiClient } from "@/server/ia/gemini";
import { promptAnalisisFoto } from "@/server/ia/prompts";
import { AnalisisSchema, type Analisis } from "@/lib/tipos";

function parsearJsonModelo(texto: string): unknown {
  const limpio = texto
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(limpio);
}

async function llamarModelo(
  modelo: string,
  imagenBase64: string,
  mime: string,
  espacio: "publico" | "casa",
): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) throw new Error("GEMINI_API_KEY no configurada");

  const system = promptAnalisisFoto();
  const res = await ai.models.generateContent({
    model: modelo,
    contents: [
      {
        role: "user",
        parts: [
          { text: `Analiza esta foto. Contexto: espacio=${espacio}.` },
          {
            inlineData: {
              mimeType: mime,
              data: imagenBase64,
            },
          },
        ],
      },
    ],
    config: {
      systemInstruction: system,
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const texto = res.text;
  if (!texto) throw new Error("El modelo no devolvió texto");
  return texto;
}

export async function analizarConReintentos(args: {
  imagenBase64: string;
  mime: string;
  espacio: "publico" | "casa";
}): Promise<{ analisis: Analisis; modelo: string; desde_respaldo: boolean }> {
  const cfg = getConfig();
  const primario = cfg.GEMMA_MODEL || cfg.GEMINI_MODEL;
  const respaldo = cfg.GEMINI_MODEL;

  const intentos: { modelo: string; respaldo: boolean }[] = [
    { modelo: primario, respaldo: false },
    { modelo: primario, respaldo: false },
  ];
  if (respaldo && respaldo !== primario) {
    intentos.push({ modelo: respaldo, respaldo: true });
  }

  let ultimoError: unknown;
  for (const intento of intentos) {
    try {
      const texto = await llamarModelo(
        intento.modelo,
        args.imagenBase64,
        args.mime,
        args.espacio,
      );
      const json = parsearJsonModelo(texto);
      const parsed = AnalisisSchema.safeParse(json);
      if (!parsed.success) {
        ultimoError = parsed.error;
        continue;
      }
      return {
        analisis: parsed.data,
        modelo: intento.modelo,
        desde_respaldo: intento.respaldo,
      };
    } catch (e) {
      ultimoError = e;
    }
  }

  throw ultimoError instanceof Error
    ? ultimoError
    : new Error("No se pudo validar el análisis de la foto");
}

/** Respaldo determinista si no hay API o fallan todos los modelos. */
export function analisisRespaldoDeterminista(
  espacio: "publico" | "casa",
): Analisis {
  return {
    es_valida: true,
    motivo_rechazo: null,
    tipo_recipiente: "llanta",
    agua_visible: "si",
    tiene_tapa: "no_aplica",
    larvas_visibles: "no_se_puede_determinar",
    confianza_ia: 0.55,
    explicacion:
      "Análisis de respaldo (sin modelo): se asume una llanta con agua. Revisa tú la foto y la acción del Minsa.",
    accion_recomendada:
      espacio === "publico" ? "reportar_a_autoridad" : "eliminar",
  };
}
