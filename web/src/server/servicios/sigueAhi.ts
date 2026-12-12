import "server-only";
import { randomUUID } from "crypto";
import { buscarCasos } from "@/lib/casos";
import { calcularPrioridad } from "@/lib/prioridad";
import type { Analisis } from "@/lib/tipos";
import {
  actualizarFoco,
  insertarConfirmacion,
  obtenerFoco,
} from "@/server/repositorios/focos";

export async function confirmarSigueAhi(args: {
  foco_id: string;
  dispositivo_id: string;
}) {
  const foco = await obtenerFoco(args.foco_id);
  if (!foco) {
    throw Object.assign(new Error("No encontramos ese foco."), {
      codigo: "FOCO_NO_ENCONTRADO",
      status: 404,
    });
  }

  const res = await insertarConfirmacion({
    id: randomUUID(),
    foco_id: args.foco_id,
    dispositivo_id: args.dispositivo_id,
  });
  if (res === "duplicado") {
    throw Object.assign(
      new Error("Ya confirmaste que este foco sigue ahí."),
      { codigo: "YA_CONFIRMADO", status: 409 },
    );
  }

  const confirmaciones = foco.confirmaciones + 1;
  const casos =
    foco.departamento && foco.provincia && foco.distrito
      ? buscarCasos(foco.departamento, foco.provincia, foco.distrito)
      : null;
  const dias = Math.max(
    0,
    (Date.now() - new Date(foco.creado_en).getTime()) / (24 * 3600 * 1000),
  );
  const analisis: Pick<
    Analisis,
    "confianza_ia" | "agua_visible" | "larvas_visibles"
  > = {
    confianza_ia: Number(foco.confianza_ia),
    agua_visible: "no_se_puede_determinar",
    larvas_visibles: "no_se_puede_determinar",
  };
  const desglose = calcularPrioridad({
    analisis,
    confirmaciones,
    incidenciaX100mil: casos?.incidencia_x100mil,
    diasDesdeUltimoReporte: dias,
  });

  const actualizado = await actualizarFoco(foco.id, {
    confirmaciones,
    prioridad: desglose.prioridad,
    semaforo: desglose.semaforo,
    desglose_prioridad: desglose,
  });

  return { foco: actualizado };
}
