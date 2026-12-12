import "server-only";
import { actualizarFoco, obtenerFoco } from "@/server/repositorios/focos";
import {
  guardarFotoDespuesMemoria,
  insertarHistorial,
} from "@/server/repositorios/autoridad";
import type { FocoRow } from "@/server/repositorios/memoria";

export type EstadoNuevo = FocoRow["estado"];

export async function cambiarEstadoFoco(args: {
  foco_id: string;
  estado_nuevo: EstadoNuevo;
  nota?: string | null;
  autoridad?: string | null;
  foto_despues?: Buffer | null;
}): Promise<FocoRow> {
  const foco = await obtenerFoco(args.foco_id);
  if (!foco) {
    throw Object.assign(new Error("No encontramos ese foco."), {
      codigo: "FOCO_NO_ENCONTRADO",
      status: 404,
    });
  }

  if (args.estado_nuevo === "resuelto") {
    if (!args.foto_despues || args.foto_despues.byteLength === 0) {
      throw Object.assign(
        new Error(
          "Para marcar resuelto debes subir la foto del después.",
        ),
        { codigo: "FOTO_DESPUES_OBLIGATORIA", status: 400 },
      );
    }
  }

  if (args.estado_nuevo === "descartado") {
    const nota = args.nota?.trim();
    if (!nota) {
      throw Object.assign(
        new Error("Para descartar un foco escribe una nota con el motivo."),
        { codigo: "NOTA_OBLIGATORIA", status: 400 },
      );
    }
  }

  let foto_despues_path = foco.foto_despues_path;
  if (args.foto_despues && args.foto_despues.byteLength > 0) {
    foto_despues_path = await guardarFotoDespuesMemoria(
      foco.id,
      args.foto_despues,
    );
  }

  await insertarHistorial({
    foco_id: foco.id,
    estado_anterior: foco.estado,
    estado_nuevo: args.estado_nuevo,
    nota: args.nota?.trim() || null,
    autoridad: args.autoridad ?? "Autoridad (demo)",
  });

  return actualizarFoco(foco.id, {
    estado: args.estado_nuevo,
    foto_despues_path,
  });
}
