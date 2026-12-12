import { readFileSync } from "fs";
import path from "path";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { claveDistrito, normalizarNombre } from "./normalizar";

export type DistritoGeo = {
  ubigeo: string;
  departamento: string;
  provincia: string;
  distrito: string;
  clave: string;
};

type Props = {
  IDDIST?: string;
  NOMBDEP?: string;
  NOMBPROV?: string;
  NOMBDIST?: string;
  [k: string]: unknown;
};

let features: Feature<Polygon | MultiPolygon, Props>[] | null = null;
let listaBusqueda: DistritoGeo[] | null = null;

function cargarFeatures(): Feature<Polygon | MultiPolygon, Props>[] {
  if (features) return features;
  const archivo = path.join(
    process.cwd(),
    "src",
    "data",
    "distritos_peru.geojson",
  );
  const raw = readFileSync(/*turbopackIgnore: true*/ archivo, "utf8");
  const geo = JSON.parse(raw) as FeatureCollection<
    Polygon | MultiPolygon,
    Props
  >;
  features = geo.features.filter(
    (f): f is Feature<Polygon | MultiPolygon, Props> =>
      Boolean(f.geometry) &&
      (f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon"),
  );
  return features;
}

function propsADistrito(p: Props): DistritoGeo | null {
  const departamento = String(p.NOMBDEP ?? "").trim();
  const provincia = String(p.NOMBPROV ?? "").trim();
  const distrito = String(p.NOMBDIST ?? "").trim();
  const ubigeo = String(p.IDDIST ?? "").trim();
  if (!departamento || !provincia || !distrito) return null;
  return {
    ubigeo,
    departamento,
    provincia,
    distrito,
    clave: claveDistrito(departamento, provincia, distrito),
  };
}

export function distritoPorPunto(lat: number, lng: number): DistritoGeo | null {
  const pt = point([lng, lat]);
  for (const f of cargarFeatures()) {
    try {
      if (booleanPointInPolygon(pt, f)) {
        return propsADistrito(f.properties ?? {});
      }
    } catch {
      /* geometría inválida */
    }
  }
  return null;
}

export function listarDistritos(): DistritoGeo[] {
  if (listaBusqueda) return listaBusqueda;
  const vistos = new Set<string>();
  const out: DistritoGeo[] = [];
  for (const f of cargarFeatures()) {
    const d = propsADistrito(f.properties ?? {});
    if (!d || vistos.has(d.clave)) continue;
    vistos.add(d.clave);
    out.push(d);
  }
  out.sort((a, b) => a.distrito.localeCompare(b.distrito, "es"));
  listaBusqueda = out;
  return out;
}

export function buscarDistritos(q: string, limite = 12): DistritoGeo[] {
  const n = normalizarNombre(q);
  if (n.length < 2) return [];
  return listarDistritos()
    .filter(
      (d) =>
        normalizarNombre(d.distrito).includes(n) ||
        normalizarNombre(d.provincia).includes(n) ||
        normalizarNombre(`${d.distrito} ${d.departamento}`).includes(n),
    )
    .slice(0, limite);
}

export function centroAproxDistrito(
  distrito: DistritoGeo,
): { lat: number; lng: number } | null {
  const clave = distrito.clave;
  for (const f of cargarFeatures()) {
    const d = propsADistrito(f.properties ?? {});
    if (!d || d.clave !== clave) continue;
    const coords =
      f.geometry.type === "Polygon"
        ? f.geometry.coordinates[0]
        : f.geometry.coordinates[0][0];
    if (!coords?.length) return null;
    let sx = 0;
    let sy = 0;
    for (const c of coords) {
      sx += c[0];
      sy += c[1];
    }
    return { lng: sx / coords.length, lat: sy / coords.length };
  }
  return null;
}
