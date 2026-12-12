import { Suspense } from "react";
import { PanelAutoridad } from "@/components/autoridad/PanelAutoridad";

export default function AutoridadPage() {
  return (
    <Suspense
      fallback={
        <p className="p-8 font-titulo text-xl text-navy">Cargando panel…</p>
      }
    >
      <PanelAutoridad />
    </Suspense>
  );
}
