"use client";

import { useEffect, useState } from "react";
import { CRIADEROS_FRECUENTES, MENSAJE_VACIAR_NO_BASTA } from "@/content/minsa";

type EstadoPunto = "" | "sin_agua" | "escobille" | "elimine";

const OPCIONES: { value: EstadoPunto; label: string }[] = [
  { value: "sin_agua", label: "Revisado, sin agua" },
  { value: "escobille", label: "Lo escobillé y tapé" },
  { value: "elimine", label: "Lo eliminé" },
];

export default function RevisionSemanalPage() {
  const [estados, setEstados] = useState<EstadoPunto[]>(
    () => CRIADEROS_FRECUENTES.map(() => "" as EstadoPunto),
  );
  const [recordatorio, setRecordatorio] = useState<string | null>(null);

  useEffect(() => {
    const guardado = localStorage.getItem("bsd_revision_proxima");
    if (guardado) setRecordatorio(guardado);
  }, []);

  const revisados = estados.filter(Boolean).length;

  function recordar() {
    const proxima = new Date();
    proxima.setDate(proxima.getDate() + 7);
    const iso = proxima.toISOString();
    localStorage.setItem("bsd_revision_proxima", iso);
    setRecordatorio(iso);
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-8">
      <h1 className="font-titulo text-2xl text-navy">
        10 minutos contra el dengue
      </h1>
      <p className="mt-2 text-[15px] text-navy/80">
        Lista de verificación familiar del Minsa. No se envía nada al servidor.
      </p>
      <p className="mt-3 rounded-2xl border border-navy/10 bg-agua p-3 text-sm text-navy">
        {MENSAJE_VACIAR_NO_BASTA}
      </p>

      <ol className="mt-6 space-y-4">
        {CRIADEROS_FRECUENTES.map((item, i) => (
          <li key={item} className="rounded-2xl border border-navy/10 bg-blanco p-3">
            <p className="font-bold text-navy">
              {i + 1}. {item}
            </p>
            <fieldset className="mt-2">
              <legend className="sr-only">Estado de {item}</legend>
              <div className="flex flex-col gap-2">
                {OPCIONES.map((op) => (
                  <label
                    key={op.value}
                    className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"
                  >
                    <input
                      type="radio"
                      name={`punto-${i}`}
                      value={op.value}
                      checked={estados[i] === op.value}
                      onChange={() => {
                        const next = [...estados];
                        next[i] = op.value;
                        setEstados(next);
                      }}
                      className="h-4 w-4 accent-azul"
                    />
                    {op.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-2xl border border-navy/10 bg-blanco p-4" aria-live="polite">
        <p className="font-titulo text-lg text-navy">
          Resumen: {revisados} de {CRIADEROS_FRECUENTES.length} puntos marcados
        </p>
        <button
          type="button"
          onClick={recordar}
          className="mt-4 flex min-h-14 w-full items-center justify-center rounded-full bg-azul font-titulo text-lg text-blanco shadow-sticker focus-visible:ring-4 focus-visible:ring-azul/40"
        >
          Recordármelo la próxima semana
        </button>
        {recordatorio && (
          <p className="mt-3 text-sm text-navy/70">
            Próximo recordatorio guardado:{" "}
            {new Date(recordatorio).toLocaleDateString("es-PE", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}
      </div>
    </div>
  );
}
