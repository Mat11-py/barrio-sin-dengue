import { describe, expect, it } from "vitest";
import {
  RADIO_METROS,
  VENTANA_HORAS,
  esDuplicado,
  metrosEntre,
} from "./agrupacion";

describe("agrupacion", () => {
  it("usa radio de 30 m", () => {
    expect(RADIO_METROS).toBe(30);
    expect(VENTANA_HORAS).toBe(48);
  });

  it("detecta puntos a menos de 30 m", () => {
    const a = { lat: -12.05, lng: -77.05 };
    const cerca = { lat: -12.0501, lng: -77.05 };
    const lejos = { lat: -12.06, lng: -77.05 };
    expect(metrosEntre(a, cerca)).toBeLessThan(30);
    expect(metrosEntre(a, lejos)).toBeGreaterThan(30);
  });

  it("exige mismo espacio y foco activo o reciente", () => {
    const foco = {
      id: "1",
      lat: -12.05,
      lng: -77.05,
      espacio: "publico" as const,
      estado: "pendiente",
      creado_en: new Date(),
    };
    expect(
      esDuplicado({ lat: -12.0501, lng: -77.05, espacio: "publico" }, foco),
    ).toBe(true);
    expect(
      esDuplicado({ lat: -12.0501, lng: -77.05, espacio: "casa" }, foco),
    ).toBe(false);
  });
});
