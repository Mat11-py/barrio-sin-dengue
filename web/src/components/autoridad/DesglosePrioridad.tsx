import type { DesglosePrioridad as Desglose } from "@/lib/prioridad";

const LABELS: { key: keyof Pick<Desglose, "ia" | "vecinos" | "incidencia" | "recencia">; label: string }[] = [
  { key: "ia", label: "Señal de la IA" },
  { key: "vecinos", label: "Confirmaciones vecinales" },
  { key: "incidencia", label: "Incidencia del distrito" },
  { key: "recencia", label: "Recencia del reporte" },
];

type Props = { desglose: Desglose | null | undefined };

export function DesglosePrioridad({ desglose }: Props) {
  if (!desglose) {
    return (
      <p className="text-sm text-navy/70">Sin desglose de prioridad guardado.</p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="font-titulo text-lg text-navy">
        Prioridad {desglose.prioridad.toFixed(2)}
      </p>
      {LABELS.map(({ key, label }) => {
        const valor = desglose[key];
        const peso = desglose.pesos[key];
        const aporte = valor * peso;
        return (
          <div key={key}>
            <div className="mb-1 flex justify-between text-sm text-navy">
              <span>
                {label}{" "}
                <span className="text-navy/60">(peso {peso.toFixed(2)})</span>
              </span>
              <span className="tabular-nums font-bold">
                {valor.toFixed(2)} → {aporte.toFixed(2)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded bg-navy/10">
              <div
                className="h-full rounded bg-azul"
                style={{ width: `${Math.min(100, valor * 100)}%` }}
              />
            </div>
          </div>
        );
      })}
      {desglose.bonus_larvas > 0 && (
        <p className="text-sm text-navy">
          Bonus larvas visibles: +{desglose.bonus_larvas.toFixed(2)}
        </p>
      )}
    </div>
  );
}
