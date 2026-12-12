import { NextResponse } from "next/server";
import { z } from "zod";
import { fail, ok } from "@/lib/api";
import { AnalisisSchema } from "@/lib/tipos";
import { crearReporte } from "@/server/servicios/crearReporte";

const BodyMeta = z.object({
  reporte_id: z.string().uuid(),
  dispositivo_id: z.string().min(8).max(80),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  espacio: z.enum(["publico", "casa"]),
  analisis: AnalisisSchema,
  foto_hash: z.string().optional().nullable(),
  consentimiento: z
    .object({
      opcion: z.enum(["A", "B"]),
      acepto: z.boolean(),
      fecha: z.string(),
      texto_version: z.string(),
    })
    .optional()
    .nullable(),
});

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    let meta: z.infer<typeof BodyMeta>;
    let foto: Buffer | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const analisisRaw = form.get("analisis");
      const consentimientoRaw = form.get("consentimiento");
      meta = BodyMeta.parse({
        reporte_id: form.get("reporte_id"),
        dispositivo_id: form.get("dispositivo_id"),
        lat: form.get("lat"),
        lng: form.get("lng"),
        espacio: form.get("espacio"),
        analisis:
          typeof analisisRaw === "string" ? JSON.parse(analisisRaw) : analisisRaw,
        foto_hash: form.get("foto_hash") || null,
        consentimiento:
          typeof consentimientoRaw === "string" && consentimientoRaw
            ? JSON.parse(consentimientoRaw)
            : null,
      });
      const archivo = form.get("foto");
      if (archivo instanceof File && archivo.size > 0) {
        foto = Buffer.from(await archivo.arrayBuffer());
      }
    } else {
      const json = await req.json();
      meta = BodyMeta.parse(json);
    }

    if (meta.espacio === "casa" && meta.consentimiento?.opcion === "A") {
      return NextResponse.json(
        ok({
          no_guardado: true as const,
          mensaje:
            "Tu foto no se guardó. Solo tú viste este análisis.",
        }),
      );
    }

    const data = await crearReporte({
      ...meta,
      foto,
      foto_hash: meta.foto_hash ?? null,
      consentimiento: meta.consentimiento ?? null,
    });

    return NextResponse.json(ok(data));
  } catch (e) {
    const err = e as {
      codigo?: string;
      status?: number;
      message?: string;
      issues?: unknown;
    };
    if (err instanceof z.ZodError || err.issues) {
      return NextResponse.json(
        fail("DATOS_INVALIDOS", "Revisa los datos del reporte."),
        { status: 400 },
      );
    }
    return NextResponse.json(
      fail(
        err.codigo ?? "ERROR_REPORTE",
        err.message ?? "No pudimos guardar el reporte. Inténtalo de nuevo.",
      ),
      { status: err.status ?? 500 },
    );
  }
}
