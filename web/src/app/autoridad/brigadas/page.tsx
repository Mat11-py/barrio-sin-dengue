import Link from "next/link";

export default function BrigadasPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="font-titulo text-2xl text-navy">Planificar brigadas</h1>
      <p className="mt-2 text-[15px] text-navy/80">
        El agente de brigada, las rutas por colores y el PDF del día llegan en
        la Fase 4.
      </p>
      <Link
        href="/autoridad"
        className="mt-6 inline-flex min-h-11 items-center font-bold text-azul focus-visible:ring-4 focus-visible:ring-azul/40"
      >
        Volver al panel
      </Link>
    </div>
  );
}
