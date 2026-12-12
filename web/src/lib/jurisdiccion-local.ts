const CLAVE = "bsd_jurisdiccion_autoridad";

export type JurisdiccionGuardada = {
  ubigeo: string;
  departamento: string;
  provincia: string;
  distrito: string;
};

export function leerJurisdiccion(): JurisdiccionGuardada | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as JurisdiccionGuardada) : null;
  } catch {
    return null;
  }
}

export function guardarJurisdiccion(j: JurisdiccionGuardada): void {
  localStorage.setItem(CLAVE, JSON.stringify(j));
}
