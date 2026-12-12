import { describe, expect, it } from "vitest";
import {
  PESOS,
  UMBRALES_SEMAFORO,
  calcularPrioridad,
  semaforoDePrioridad,
} from "./prioridad";

describe("prioridad", () => {
  it("los pesos suman 1", () => {
    const suma = PESOS.ia + PESOS.vecinos + PESOS.incidencia + PESOS.recencia;
    expect(suma).toBeCloseTo(1, 5);
  });

  it("aplica umbrales del semáforo", () => {
    expect(semaforoDePrioridad(UMBRALES_SEMAFORO.alta)).toBe("alta");
    expect(semaforoDePrioridad(UMBRALES_SEMAFORO.media)).toBe("media");
    expect(semaforoDePrioridad(0.1)).toBe("baja");
  });

  it("suma bonus por larvas con tope 1", () => {
    const d = calcularPrioridad({
      analisis: {
        confianza_ia: 1,
        agua_visible: "si",
        larvas_visibles: "si",
      },
      confirmaciones: 5,
      incidenciaX100mil: 2000,
      diasDesdeUltimoReporte: 0,
    });
    expect(d.bonus_larvas).toBe(0.1);
    expect(d.prioridad).toBeLessThanOrEqual(1);
    expect(d.semaforo).toBe("alta");
  });
});
