import { Phone, MessageCircle, Mail } from "lucide-react";
import { CANALES_OFICIALES } from "@/content/minsa";

const ICONOS = [Phone, MessageCircle, Mail];

export function PieCanales() {
  return (
    <footer className="border-t border-navy/10 bg-white px-4 py-6">
      <p className="mb-3 font-titulo text-base text-navy">Canales oficiales del Minsa</p>
      <ul className="flex flex-col gap-3">
        {CANALES_OFICIALES.map((c, i) => {
          const Icon = ICONOS[i] ?? Phone;
          return (
            <li key={c.etiqueta} className="flex items-start gap-3 text-sm text-navy">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-azul" strokeWidth={2} aria-hidden />
              <span>
                <span className="font-bold">{c.etiqueta}</span>
                <br />
                {c.detalle}
              </span>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
