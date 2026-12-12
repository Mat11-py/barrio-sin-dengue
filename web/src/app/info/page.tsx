import { PieCanales } from "@/components/PieCanales";
import {
  FUMIGACION,
  SIGNOS_ALARMA,
  VACUNACION,
} from "@/content/minsa";

export default function InfoPage() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
      <div className="px-4 py-8">
        <h1 className="font-titulo text-2xl text-navy">Información oficial</h1>
        <p className="mt-1 text-sm text-navy/70">Fuente: Minsa · gob.pe</p>

        <section className="mt-8 rounded-2xl border border-navy/10 bg-agua p-4">
          <h2 className="font-titulo text-xl text-navy">Signos de alarma</h2>
          <p className="mt-2 text-[15px] text-navy">{SIGNOS_ALARMA.titulo}</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-navy">
            {SIGNOS_ALARMA.senales.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="mt-4 font-bold text-navy">{SIGNOS_ALARMA.no_automedicarse}</p>
          <a
            href={SIGNOS_ALARMA.enlace.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center font-bold text-azul underline focus-visible:ring-4 focus-visible:ring-azul/40"
          >
            {SIGNOS_ALARMA.enlace.texto}
          </a>
        </section>

        <section className="mt-8">
          <h2 className="font-titulo text-xl text-navy">Si programan una fumigación</h2>
          <h3 className="mt-4 font-bold text-navy">Antes</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
            {FUMIGACION.antes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3 className="mt-4 font-bold text-navy">Durante</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
            {FUMIGACION.durante.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3 className="mt-4 font-bold text-navy">Después</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
            {FUMIGACION.despues.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>

        <section className="mt-8 rounded-2xl border border-navy/10 bg-blanco p-4">
          <h2 className="font-titulo text-xl text-navy">Vacunación</h2>
          <p className="mt-2 text-[15px] text-navy">{VACUNACION.texto}</p>
          <a
            href={VACUNACION.enlace.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center font-bold text-azul underline focus-visible:ring-4 focus-visible:ring-azul/40"
          >
            {VACUNACION.enlace.texto}
          </a>
        </section>
      </div>
      <PieCanales />
    </div>
  );
}
