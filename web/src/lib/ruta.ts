/**
 * Agrupación k-means y orden de visita (vecino más cercano + 2-opt).
 * Stub de Fase 0; se completa en Fase 4.
 */

export type PuntoRuta = { id: string; lat: number; lng: number };

export function agruparFocos(
  focos: PuntoRuta[],
  nBrigadas: number,
): PuntoRuta[][] {
  if (focos.length === 0 || nBrigadas < 1) return [];
  const k = Math.min(nBrigadas, focos.length);
  const grupos: PuntoRuta[][] = Array.from({ length: k }, () => []);
  focos.forEach((f, i) => {
    grupos[i % k].push(f);
  });
  return grupos;
}

export function ordenarRuta(
  grupo: PuntoRuta[],
  _inicio: { lat: number; lng: number },
): PuntoRuta[] {
  return [...grupo];
}
