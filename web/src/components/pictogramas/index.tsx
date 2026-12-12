import type { ReactElement, ReactNode } from "react";
import type { TipoRecipienteId } from "@/lib/tipos";
import { Sticker } from "./Sticker";

type PictoProps = {
  size?: number;
  className?: string;
  "aria-label"?: string;
};

function Base({
  size,
  className,
  "aria-label": ariaLabel,
  children,
}: PictoProps & { children: ReactNode }) {
  return (
    <Sticker size={size} className={className} aria-label={ariaLabel}>
      {children}
    </Sticker>
  );
}

export function PictoTanque(props: PictoProps) {
  return (
    <Base {...props}>
      <rect x="18" y="20" width="28" height="28" rx="3" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <rect x="24" y="14" width="16" height="8" rx="2" fill="#031C3E" />
      <ellipse cx="32" cy="34" rx="8" ry="4" fill="#56A303" opacity="0.85" />
    </Base>
  );
}

export function PictoBalde(props: PictoProps) {
  return (
    <Base {...props}>
      <path d="M22 22h20l-2 26H24L22 22z" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <path d="M26 22c0-6 12-6 12 0" fill="none" stroke="#031C3E" strokeWidth="2" />
      <ellipse cx="32" cy="36" rx="6" ry="3" fill="#56A303" opacity="0.85" />
    </Base>
  );
}

export function PictoLlanta(props: PictoProps) {
  return (
    <Base {...props}>
      <circle cx="32" cy="34" r="16" fill="#031C3E" />
      <circle cx="32" cy="34" r="9" fill="#F7F8FA" stroke="#031C3E" strokeWidth="1.5" />
      <circle cx="32" cy="34" r="4" fill="#031C3E" />
      <ellipse cx="32" cy="30" rx="5" ry="2.5" fill="#56A303" opacity="0.9" />
    </Base>
  );
}

export function PictoBotella(props: PictoProps) {
  return (
    <Base {...props}>
      <rect x="28" y="12" width="8" height="8" rx="1" fill="#024D89" stroke="#031C3E" strokeWidth="1.2" />
      <path d="M24 22h16l-2 28H26L24 22z" fill="#D8F0FD" stroke="#031C3E" strokeWidth="1.5" />
      <ellipse cx="32" cy="38" rx="5" ry="3" fill="#56A303" opacity="0.8" />
    </Base>
  );
}

export function PictoFlorero(props: PictoProps) {
  return (
    <Base {...props}>
      <path d="M26 28h12l2 20H24l2-20z" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <path d="M32 28c0-8-6-12-6-12" fill="none" stroke="#56A303" strokeWidth="2" />
      <path d="M32 28c0-8 6-12 6-12" fill="none" stroke="#56A303" strokeWidth="2" />
      <circle cx="26" cy="16" r="3" fill="#EB1710" />
      <circle cx="38" cy="16" r="3" fill="#F6CB2F" />
    </Base>
  );
}

export function PictoBebedero(props: PictoProps) {
  return (
    <Base {...props}>
      <ellipse cx="32" cy="40" rx="16" ry="8" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <ellipse cx="32" cy="38" rx="12" ry="5" fill="#56A303" opacity="0.85" />
      <circle cx="24" cy="24" r="5" fill="#F6CB2F" stroke="#031C3E" strokeWidth="1.2" />
    </Base>
  );
}

export function PictoPlanta(props: PictoProps) {
  return (
    <Base {...props}>
      <rect x="22" y="34" width="20" height="14" rx="2" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <ellipse cx="32" cy="38" rx="7" ry="3" fill="#56A303" opacity="0.8" />
      <path d="M32 34v-14M32 28c-6-2-8-8-8-8M32 24c6-2 8-8 8-8" fill="none" stroke="#56A303" strokeWidth="2" strokeLinecap="round" />
    </Base>
  );
}

export function PictoMaceta(props: PictoProps) {
  return (
    <Base {...props}>
      <ellipse cx="32" cy="44" rx="14" ry="5" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <path d="M24 22h16l-2 16H26L24 22z" fill="#EB1710" stroke="#031C3E" strokeWidth="1.5" />
      <path d="M32 22v-8M28 18c0-4 8-4 8 0" fill="none" stroke="#56A303" strokeWidth="2" />
    </Base>
  );
}

export function PictoCanaleta(props: PictoProps) {
  return (
    <Base {...props}>
      <path d="M12 28h40v6H12z" fill="#031C3E" />
      <path d="M14 34h36l-4 12H18L14 34z" fill="#024D89" stroke="#031C3E" strokeWidth="1.2" />
      <ellipse cx="32" cy="40" rx="10" ry="3" fill="#56A303" opacity="0.85" />
    </Base>
  );
}

export function PictoPiscina(props: PictoProps) {
  return (
    <Base {...props}>
      <ellipse cx="32" cy="34" rx="18" ry="12" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <ellipse cx="32" cy="34" rx="12" ry="7" fill="#56A303" opacity="0.75" />
      <path d="M20 30c4 2 8 2 12 0s8-2 12 0" fill="none" stroke="#D8F0FD" strokeWidth="1.5" />
    </Base>
  );
}

export function PictoInservibles(props: PictoProps) {
  return (
    <Base {...props}>
      <rect x="16" y="28" width="14" height="18" rx="2" fill="#024D89" stroke="#031C3E" strokeWidth="1.2" transform="rotate(-12 23 37)" />
      <rect x="30" y="24" width="16" height="22" rx="2" fill="#031C3E" stroke="#031C3E" strokeWidth="1.2" transform="rotate(8 38 35)" />
      <circle cx="28" cy="22" r="5" fill="#F6CB2F" stroke="#031C3E" strokeWidth="1.2" />
    </Base>
  );
}

export function PictoCharco(props: PictoProps) {
  return (
    <Base {...props}>
      <ellipse cx="32" cy="36" rx="18" ry="10" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <ellipse cx="32" cy="36" rx="12" ry="6" fill="#56A303" opacity="0.7" />
      <path d="M18 28c3-4 8-6 14-4M40 26c3-2 6-1 8 2" fill="none" stroke="#031C3E" strokeWidth="1.5" strokeLinecap="round" />
    </Base>
  );
}

export function PictoOtro(props: PictoProps) {
  return (
    <Base {...props}>
      <rect x="20" y="22" width="24" height="24" rx="6" fill="#024D89" stroke="#031C3E" strokeWidth="1.5" />
      <text x="32" y="40" textAnchor="middle" fontSize="18" fontWeight="700" fill="#FFFFFF">
        ?
      </text>
    </Base>
  );
}

export function PictoRechazo(props: PictoProps) {
  return (
    <Base {...props}>
      <circle cx="32" cy="34" r="14" fill="#EB1710" stroke="#031C3E" strokeWidth="1.5" />
      <path d="M24 26l16 16M40 26L24 42" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </Base>
  );
}

const MAPA: Record<TipoRecipienteId, (p: PictoProps) => ReactElement> = {
  tanque_cisterna: PictoTanque,
  balde_bidon_cilindro: PictoBalde,
  llanta: PictoLlanta,
  botella_lata_envase: PictoBotella,
  florero: PictoFlorero,
  bebedero_animales: PictoBebedero,
  planta_acuatica_bambu: PictoPlanta,
  maceta_plato: PictoMaceta,
  canaleta_techo: PictoCanaleta,
  piscina_armable: PictoPiscina,
  inservibles_acumulados: PictoInservibles,
  charco_agua_estancada: PictoCharco,
  otro: PictoOtro,
};

export function PictogramaRecipiente({
  tipo,
  ...props
}: PictoProps & { tipo: TipoRecipienteId | null }) {
  if (!tipo) return <PictoRechazo {...props} />;
  const Comp = MAPA[tipo] ?? PictoOtro;
  return <Comp {...props} />;
}

export { Sticker };
