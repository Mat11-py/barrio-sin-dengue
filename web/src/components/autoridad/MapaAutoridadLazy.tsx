"use client";

import dynamic from "next/dynamic";

export const MapaAutoridadLazy = dynamic(
  () => import("./MapaAutoridad").then((m) => m.MapaAutoridad),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-navy/10 bg-blanco text-sm text-navy/70">
        Cargando mapa…
      </div>
    ),
  },
);
