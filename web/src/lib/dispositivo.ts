const CLAVE = "bsd_dispositivo_id";

export function obtenerDispositivoId(): string {
  if (typeof window === "undefined") return "servidor";
  let id = localStorage.getItem(CLAVE);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLAVE, id);
  }
  return id;
}
