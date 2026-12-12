import "server-only";
import { createHash } from "crypto";
import { getConfig } from "@/server/config";
import {
  analizarConReintentos,
  analisisRespaldoDeterminista,
} from "@/server/ia/analizar-con-modelo";
import {
  guardarCacheAnalisis,
  leerCacheAnalisis,
} from "@/server/ia/cache-analisis";
import type { Analisis } from "@/lib/tipos";

const LIMITE_BYTES = 5 * 1024 * 1024;
const MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ResultadoAnalizar = {
  analisis: Analisis;
  foto_hash: string;
  cache: boolean;
  modelo: string | null;
  respaldo: boolean;
};

export async function analizarFoto(args: {
  buffer: Buffer;
  mime: string;
  espacio: "publico" | "casa";
}): Promise<ResultadoAnalizar> {
  if (!MIMES.has(args.mime)) {
    throw Object.assign(new Error("Solo aceptamos JPEG, PNG o WebP."), {
      codigo: "TIPO_INVALIDO",
      status: 400,
    });
  }
  if (args.buffer.byteLength > LIMITE_BYTES) {
    throw Object.assign(
      new Error("La foto pesa más de 5 MB. Comprímela o toma otra más cerca."),
      { codigo: "DEMASIADO_GRANDE", status: 400 },
    );
  }

  const foto_hash = createHash("sha256").update(args.buffer).digest("hex");
  const enCache = await leerCacheAnalisis(foto_hash);
  if (enCache) {
    return {
      analisis: enCache,
      foto_hash,
      cache: true,
      modelo: null,
      respaldo: false,
    };
  }

  const cfg = getConfig();
  const inicio = Date.now();

  if (!cfg.geminiListo) {
    const analisis = analisisRespaldoDeterminista(args.espacio);
    await guardarCacheAnalisis(foto_hash, analisis);
    console.info(
      JSON.stringify({
        evento: "analizar_foto",
        duracion_ms: Date.now() - inicio,
        modelo: null,
        ok: true,
        respaldo: true,
      }),
    );
    return {
      analisis,
      foto_hash,
      cache: false,
      modelo: null,
      respaldo: true,
    };
  }

  try {
    const controlador = AbortSignal.timeout(20_000);
    void controlador;
    const { analisis, modelo, desde_respaldo } = await analizarConReintentos({
      imagenBase64: args.buffer.toString("base64"),
      mime: args.mime,
      espacio: args.espacio,
    });
    await guardarCacheAnalisis(foto_hash, analisis);
    console.info(
      JSON.stringify({
        evento: "analizar_foto",
        duracion_ms: Date.now() - inicio,
        modelo,
        ok: true,
        respaldo: desde_respaldo,
      }),
    );
    return {
      analisis,
      foto_hash,
      cache: false,
      modelo,
      respaldo: desde_respaldo,
    };
  } catch (e) {
    const analisis = analisisRespaldoDeterminista(args.espacio);
    console.info(
      JSON.stringify({
        evento: "analizar_foto",
        duracion_ms: Date.now() - inicio,
        modelo: null,
        ok: false,
        respaldo: true,
        error: e instanceof Error ? e.message : "desconocido",
      }),
    );
    return {
      analisis,
      foto_hash,
      cache: false,
      modelo: null,
      respaldo: true,
    };
  }
}
