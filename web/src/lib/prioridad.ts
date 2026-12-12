import type { Analisis, SemaforoNivel } from "./tipos";

export const PESOS = {
  ia: 0.5,
  vecinos: 0.2,
  incidencia: 0.2,
  recencia: 0.1,
} as const;

export const UMBRALES_SEMAFORO = {
  alta: 0.6,
  media: 0.35,
} as const;

export type DesglosePrioridad = {
  ia: number;
  vecinos: number;
  incidencia: number;
  recencia: number;
  bonus_larvas: number;
  pesos: typeof PESOS;
  prioridad: number;
  semaforo: SemaforoNivel;
};

export function factorIa(analisis: Pick<Analisis, "confianza_ia" | "agua_visible">): number {
  const agua =
    analisis.agua_visible === "si"
      ? 1
      : analisis.agua_visible === "no_se_puede_determinar"
        ? 0.7
        : 0.4;
  return analisis.confianza_ia * agua;
}

export function factorVecinos(confirmaciones: number): number {
  return Math.min(confirmaciones / 5, 1);
}

export function factorIncidencia(incidenciaX100mil: number | null | undefined): number {
  if (incidenciaX100mil == null || Number.isNaN(incidenciaX100mil)) return 0.3;
  return Math.min(incidenciaX100mil / 1000, 1);
}

export function factorRecencia(diasDesdeUltimoReporte: number): number {
  return Math.max(0, 1 - diasDesdeUltimoReporte / 14);
}

export function semaforoDePrioridad(prioridad: number): SemaforoNivel {
  if (prioridad >= UMBRALES_SEMAFORO.alta) return "alta";
  if (prioridad >= UMBRALES_SEMAFORO.media) return "media";
  return "baja";
}

export function calcularPrioridad(args: {
  analisis: Pick<Analisis, "confianza_ia" | "agua_visible" | "larvas_visibles">;
  confirmaciones: number;
  incidenciaX100mil: number | null | undefined;
  diasDesdeUltimoReporte: number;
}): DesglosePrioridad {
  const ia = factorIa(args.analisis);
  const vecinos = factorVecinos(args.confirmaciones);
  const incidencia = factorIncidencia(args.incidenciaX100mil);
  const recencia = factorRecencia(args.diasDesdeUltimoReporte);
  const bonus_larvas = args.analisis.larvas_visibles === "si" ? 0.1 : 0;

  let prioridad =
    PESOS.ia * ia +
    PESOS.vecinos * vecinos +
    PESOS.incidencia * incidencia +
    PESOS.recencia * recencia +
    bonus_larvas;

  prioridad = Math.min(1, Math.max(0, prioridad));

  return {
    ia,
    vecinos,
    incidencia,
    recencia,
    bonus_larvas,
    pesos: PESOS,
    prioridad,
    semaforo: semaforoDePrioridad(prioridad),
  };
}
