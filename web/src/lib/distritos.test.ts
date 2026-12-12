import { describe, expect, it } from "vitest";
import { distritoPorPunto } from "./distritos";

describe("distritos", () => {
  it("detecta un punto en San Juan de Lurigancho", () => {
    // Aprox. centro de SJL
    const d = distritoPorPunto(-11.981, -76.999);
    expect(d?.distrito.toUpperCase()).toContain("SAN JUAN DE LURIGANCHO");
  });

  it("detecta un punto en Puente Piedra", () => {
    const d = distritoPorPunto(-11.863, -77.076);
    expect(d?.distrito.toUpperCase()).toContain("PUENTE PIEDRA");
  });
});
