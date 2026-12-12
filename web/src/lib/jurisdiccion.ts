/** Mapa parcial distrito → DIRIS (solo entradas verificadas). */

const DIRIS_LIMA: Record<string, string> = {
  "SAN JUAN DE LURIGANCHO": "DIRIS Lima Centro",
  "PUENTE PIEDRA": "DIRIS Lima Norte",
};

export function municipalidadDe(distrito: string): string {
  return `Municipalidad Distrital de ${distrito}`;
}

export function autoridadSanitariaDe(
  departamento: string,
  distrito: string,
): string | null {
  if (departamento.toUpperCase() === "LIMA") {
    const diris = DIRIS_LIMA[distrito.toUpperCase()];
    return diris ?? null;
  }
  return `DIRESA ${departamento}`;
}
