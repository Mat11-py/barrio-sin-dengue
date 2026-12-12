import "server-only";
import { randomUUID } from "crypto";
import { getSupabase } from "@/lib/supabase";
import {
  memoriaFotos,
  memoriaFocos,
  memoriaHistorial,
  memoriaReportes,
  type FocoRow,
  type HistorialRow,
  type ReporteRow,
} from "./memoria";

export async function listarFocosPorUbigeo(ubigeo: string): Promise<FocoRow[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("focos")
      .select("*")
      .eq("ubigeo", ubigeo)
      .order("prioridad", { ascending: false });
    if (error) throw error;
    return (data ?? []) as FocoRow[];
  }
  return memoriaFocos
    .filter((f) => f.ubigeo === ubigeo)
    .sort((a, b) => b.prioridad - a.prioridad);
}

export async function listarFocosPorDistritoNombre(args: {
  departamento: string;
  provincia: string;
  distrito: string;
}): Promise<FocoRow[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("focos")
      .select("*")
      .ilike("departamento", args.departamento)
      .ilike("provincia", args.provincia)
      .ilike("distrito", args.distrito)
      .order("prioridad", { ascending: false });
    if (error) throw error;
    return (data ?? []) as FocoRow[];
  }
  const dep = args.departamento.toUpperCase();
  const prov = args.provincia.toUpperCase();
  const dist = args.distrito.toUpperCase();
  return memoriaFocos
    .filter(
      (f) =>
        (f.departamento ?? "").toUpperCase() === dep &&
        (f.provincia ?? "").toUpperCase() === prov &&
        (f.distrito ?? "").toUpperCase() === dist,
    )
    .sort((a, b) => b.prioridad - a.prioridad);
}

export async function listarReportesDeFoco(focoId: string): Promise<ReporteRow[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("reportes")
      .select("*")
      .eq("foco_id", focoId)
      .order("creado_en", { ascending: false });
    if (error) throw error;
    return (data ?? []) as ReporteRow[];
  }
  return memoriaReportes
    .filter((r) => r.foco_id === focoId)
    .sort((a, b) => b.creado_en.localeCompare(a.creado_en));
}

export async function listarHistorial(focoId: string): Promise<HistorialRow[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("historial_estados")
      .select("*")
      .eq("foco_id", focoId)
      .order("creado_en", { ascending: false });
    if (error) throw error;
    return (data ?? []) as HistorialRow[];
  }
  return memoriaHistorial
    .filter((h) => h.foco_id === focoId)
    .sort((a, b) => b.creado_en.localeCompare(a.creado_en));
}

export async function insertarHistorial(
  row: Omit<HistorialRow, "id" | "creado_en"> & { id?: string },
): Promise<HistorialRow> {
  const creado_en = new Date().toISOString();
  const full: HistorialRow = {
    id: row.id ?? randomUUID(),
    foco_id: row.foco_id,
    estado_anterior: row.estado_anterior,
    estado_nuevo: row.estado_nuevo,
    nota: row.nota,
    autoridad: row.autoridad,
    creado_en,
  };
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("historial_estados")
      .insert(full)
      .select("*")
      .single();
    if (error) throw error;
    return data as HistorialRow;
  }
  memoriaHistorial.push(full);
  return full;
}

export async function urlFirmada(path: string | null): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith("data:")) return path;
  if (path.startsWith("memoria/")) {
    return memoriaFotos.get(path) ?? null;
  }
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.storage
    .from("fotos")
    .createSignedUrl(path, 60 * 10);
  if (error) return null;
  return data.signedUrl;
}

export async function guardarFotoDespuesMemoria(
  focoId: string,
  buffer: Buffer,
): Promise<string> {
  const path = `despues/${focoId}.jpg`;
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.storage.from("fotos").upload(path, buffer, {
      contentType: "image/jpeg",
      upsert: true,
    });
    if (error) throw error;
    return path;
  }
  const dataUrl = `data:image/jpeg;base64,${buffer.toString("base64")}`;
  const memPath = `memoria/${path}`;
  memoriaFotos.set(memPath, dataUrl);
  return memPath;
}
