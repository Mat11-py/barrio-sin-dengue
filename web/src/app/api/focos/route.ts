import { NextResponse } from "next/server";
import { z } from "zod";
import { fail, ok } from "@/lib/api";
import { listarFocosVisiblesBbox } from "@/server/repositorios/focos";

const Query = z.object({
  bbox: z.string().regex(/^-?\d+(\.\d+)?(,-?\d+(\.\d+)?){3}$/),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = Query.safeParse({ bbox: searchParams.get("bbox") });
    if (!parsed.success) {
      return NextResponse.json(
        fail(
          "BBOX_INVALIDO",
          "El mapa necesita un área válida (bbox=minLng,minLat,maxLng,maxLat).",
        ),
        { status: 400 },
      );
    }
    const [minLng, minLat, maxLng, maxLat] = parsed.data.bbox
      .split(",")
      .map(Number);

    const focos = await listarFocosVisiblesBbox({
      minLat,
      minLng,
      maxLat,
      maxLng,
    });

    // Público: sin rutas de fotos
    const data = focos.map((f) => ({
      id: f.id,
      lat: f.lat,
      lng: f.lng,
      tipo_recipiente: f.tipo_recipiente,
      accion_recomendada: f.accion_recomendada,
      semaforo: f.semaforo,
      prioridad: f.prioridad,
      estado: f.estado,
      confirmaciones: f.confirmaciones,
      distrito: f.distrito,
      explicacion_ia: f.explicacion_ia,
      creado_en: f.creado_en,
    }));

    return NextResponse.json(ok(data));
  } catch (e) {
    return NextResponse.json(
      fail(
        "ERROR_FOCOS",
        e instanceof Error ? e.message : "No pudimos cargar los focos.",
      ),
      { status: 500 },
    );
  }
}
