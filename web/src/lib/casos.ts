import { readFileSync } from "fs";
import path from "path";
import { claveDistrito, normalizarNombre } from "./normalizar";

export type CasosDistrito = {
  clave: string;
  departamento: string;
  provincia: string;
  distrito: string;
  casos: number;
  incidencia_x100mil: number | null;
  fallecidos: number;
  fecha_corte: string;
};

let cache: Map<string, CasosDistrito> | null = null;

function cargar(): Map<string, CasosDistrito> {
  if (cache) return cache;
  const archivo = path.join(process.cwd(), "src", "data", "casos_distrito.csv");
  const texto = readFileSync(archivo, "utf8");
  const lineas = texto.trim().split(/\r?\n/);
  const mapa = new Map<string, CasosDistrito>();

  for (let i = 1; i < lineas.length; i++) {
    const cols = lineas[i].split(",");
    if (cols.length < 8) continue;
    const [
      clave,
      departamento,
      provincia,
      distrito,
      casos,
      incidencia,
      fallecidos,
      fecha_corte,
    ] = cols;
    const incidenciaNum =
      incidencia === "" || incidencia === "null" ? null : Number(incidencia);
    const fila: CasosDistrito = {
      clave: clave || claveDistrito(departamento, provincia, distrito),
      departamento,
      provincia,
      distrito,
      casos: Number(casos) || 0,
      incidencia_x100mil: incidenciaNum != null && !Number.isNaN(incidenciaNum)
        ? incidenciaNum
        : null,
      fallecidos: Number(fallecidos) || 0,
      fecha_corte,
    };
    mapa.set(fila.clave, fila);
    mapa.set(
      claveDistrito(departamento, provincia, distrito),
      fila,
    );
  }

  cache = mapa;
  return mapa;
}

export function buscarCasos(
  departamento: string,
  provincia: string,
  distrito: string,
): CasosDistrito | null {
  const mapa = cargar();
  return mapa.get(claveDistrito(departamento, provincia, distrito)) ?? null;
}

export function buscarCasosPorClave(clave: string): CasosDistrito | null {
  return cargar().get(normalizarNombre(clave).replace(/\|/g, "|")) ??
    cargar().get(clave) ??
    null;
}

export function listarCasos(): CasosDistrito[] {
  const vistos = new Set<string>();
  const out: CasosDistrito[] = [];
  for (const fila of cargar().values()) {
    if (vistos.has(fila.clave)) continue;
    vistos.add(fila.clave);
    out.push(fila);
  }
  return out;
}
