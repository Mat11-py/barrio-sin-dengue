const CLAVE = "bsd_ultimo_distrito";

export type DistritoGuardado = {
  ubigeo: string;
  departamento: string;
  provincia: string;
  distrito: string;
  lat?: number;
  lng?: number;
};

export function leerDistritoGuardado(): DistritoGuardado | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CLAVE);
    if (!raw) return null;
    return JSON.parse(raw) as DistritoGuardado;
  } catch {
    return null;
  }
}

export function guardarDistrito(d: DistritoGuardado): void {
  localStorage.setItem(CLAVE, JSON.stringify(d));
}
