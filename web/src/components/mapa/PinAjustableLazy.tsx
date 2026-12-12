"use client";

import dynamic from "next/dynamic";

export const PinAjustableLazy = dynamic(
  () => import("./PinAjustable").then((m) => m.PinAjustable),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-navy/10 bg-blanco text-sm text-navy/70">
        Cargando mapa…
      </div>
    ),
  },
);
