import { NextResponse } from "next/server";
import { fail, ok } from "@/lib/api";
import { listarFocosAutoridad } from "@/server/servicios/autoridadFocos";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const data = await listarFocosAutoridad({
      ubigeo: searchParams.get("ubigeo") ?? undefined,
      departamento: searchParams.get("departamento") ?? undefined,
      provincia: searchParams.get("provincia") ?? undefined,
      distrito: searchParams.get("distrito") ?? undefined,
    });
    return NextResponse.json(ok(data));
  } catch (e) {
    const err = e as { codigo?: string; status?: number; message?: string };
    return NextResponse.json(
      fail(
        err.codigo ?? "ERROR_AUTORIDAD",
        err.message ?? "No pudimos cargar los focos de la jurisdicción.",
      ),
      { status: err.status ?? 500 },
    );
  }
}
