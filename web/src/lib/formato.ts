export function formatearFechaLarga(iso: string): string {
  const d = new Date(iso + (iso.includes("T") ? "" : "T12:00:00"));
  return d.toLocaleDateString("es-PE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatearNumero(n: number): string {
  return new Intl.NumberFormat("es-PE").format(n);
}

export function haceCuanto(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const dias = Math.floor(ms / (24 * 3600 * 1000));
  if (dias <= 0) return "Reportado hoy";
  if (dias === 1) return "Reportado hace 1 día";
  return `Reportado hace ${dias} días`;
}
