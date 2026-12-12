import "server-only";
import type { Analisis } from "@/lib/tipos";
import { getSupabase } from "@/lib/supabase";

const memoria = new Map<string, Analisis>();

export async function leerCacheAnalisis(
  hash: string,
): Promise<Analisis | null> {
  if (memoria.has(hash)) return memoria.get(hash)!;

  const sb = getSupabase();
  if (!sb) return null;
  try {
    const { data, error } = await sb
      .from("cache_analisis")
      .select("analisis")
      .eq("foto_hash", hash)
      .maybeSingle();
    if (error || !data) return null;
    memoria.set(hash, data.analisis as Analisis);
    return data.analisis as Analisis;
  } catch {
    return null;
  }
}

export async function guardarCacheAnalisis(
  hash: string,
  analisis: Analisis,
): Promise<void> {
  memoria.set(hash, analisis);
  const sb = getSupabase();
  if (!sb) return;
  try {
    await sb.from("cache_analisis").upsert({
      foto_hash: hash,
      analisis,
    });
  } catch {
    /* la caché en memoria basta para la demo */
  }
}
