import { NextResponse } from "next/server";
import { z } from "zod";
import { fail, ok } from "@/lib/api";
import { buscarCasos } from "@/lib/casos";
import {
  buscarDistritos,
  centroAproxDistrito,
  distritoPorPunto,
  listarDistritos,
} from "@/lib/distritos";
import { getConfig } from "@/server/config";

const QueryPunto = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const listar = searchParams.get("listar");
    const cfg = getConfig();
    const fecha_corte = cfg.NEXT_PUBLIC_FECHA_CORTE_CASOS;

    if (q != null) {
      const encontrados = buscarDistritos(q);
      return NextResponse.json(
        ok(
          encontrados.map((d) => ({
            ...d,
            centro: centroAproxDistrito(d),
          })),
        ),
      );
    }

    if (listar === "1") {
      return NextResponse.json(
        ok(
          listarDistritos().map((d) => ({
            ubigeo: d.ubigeo,
            departamento: d.departamento,
            provincia: d.provincia,
            distrito: d.distrito,
            clave: d.clave,
          })),
        ),
      );
    }

    const parsed = QueryPunto.safeParse({
      lat: searchParams.get("lat"),
      lng: searchParams.get("lng"),
    });
    if (!parsed.success) {
      return NextResponse.json(
        fail(
          "COORDENADAS_INVALIDAS",
          "Indica latitud y longitud, o busca un distrito con ?q=.",
        ),
        { status: 400 },
      );
    }

    const geo = distritoPorPunto(parsed.data.lat, parsed.data.lng);
    if (!geo) {
      return NextResponse.json(
        fail(
          "SIN_DISTRITO",
          "No reconocimos el distrito en ese punto. Elige uno en el buscador.",
        ),
        { status: 404 },
      );
    }

    const casos = buscarCasos(geo.departamento, geo.provincia, geo.distrito);
    return NextResponse.json(
      ok({
        ubigeo: geo.ubigeo,
        departamento: geo.departamento,
        provincia: geo.provincia,
        distrito: geo.distrito,
        casos: casos?.casos ?? 0,
        incidencia: casos?.incidencia_x100mil ?? null,
        fallecidos: casos?.fallecidos ?? 0,
        fecha_corte: casos?.fecha_corte ?? fecha_corte,
        fuente: "CDC Minsa",
      }),
    );
  } catch (e) {
    return NextResponse.json(
      fail(
        "ERROR_DISTRITO",
        e instanceof Error ? e.message : "No pudimos resolver el distrito.",
      ),
      { status: 500 },
    );
  }
}
