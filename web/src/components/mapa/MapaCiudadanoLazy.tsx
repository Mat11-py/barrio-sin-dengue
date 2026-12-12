"use client";

import dynamic from "next/dynamic";

export const MapaCiudadanoLazy = dynamic(
  () => import("./MapaCiudadano").then((m) => m.MapaCiudadano),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center bg-cal text-navy">
        <p className="font-titulo text-xl">Cargando mapa…</p>
      </div>
    ),
  },
);
