import "server-only";
import { readFileSync } from "fs";
import path from "path";

let cacheAnalisis: string | null = null;

/** Carga el prompt desde prompts/ sin reescribirlo en código. */
export function promptAnalisisFoto(): string {
  if (cacheAnalisis) return cacheAnalisis;
  const candidatos = [
    path.join(process.cwd(), "prompts", "analisis_foto.md"),
    path.join(process.cwd(), "..", "prompts", "analisis_foto.md"),
  ];
  for (const p of candidatos) {
    try {
      const raw = readFileSync(/*turbopackIgnore: true*/ p, "utf8");
      const marcador = "## Instrucción de sistema";
      const idx = raw.indexOf(marcador);
      if (idx === -1) {
        cacheAnalisis = raw.trim();
      } else {
        const desde = raw.slice(idx + marcador.length);
        const finEjemplos = desde.indexOf("\n---\n");
        const cuerpo =
          finEjemplos === -1 ? desde : desde.slice(0, finEjemplos);
        // Quitar el bloque de esquema de ejemplo markdown si confunde; dejar instrucciones
        cacheAnalisis = cuerpo.replace(/```json[\s\S]*?```/g, "").trim();
      }
      return cacheAnalisis;
    } catch {
      /* probar siguiente */
    }
  }
  throw new Error(
    "No se encontró prompts/analisis_foto.md. Colócalo en la raíz del repo.",
  );
}
