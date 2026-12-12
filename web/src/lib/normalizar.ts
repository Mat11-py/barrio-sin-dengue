/** Normaliza nombres geográficos: mayúsculas, sin tildes, espacios simples. */
export function normalizarNombre(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function claveDistrito(
  departamento: string,
  provincia: string,
  distrito: string,
): string {
  return [
    normalizarNombre(departamento),
    normalizarNombre(provincia),
    normalizarNombre(distrito),
  ].join("|");
}
