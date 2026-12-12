# Barrio Sin Dengue

Plataforma ciudadana con IA (Gemma 4 · API de Gemini) para encontrar y eliminar criaderos del zancudo del dengue, conectando a los vecinos con su municipalidad y su DIRIS.

**Hackathon DevFest Lima 2026 · GDG Lima · 12 de diciembre · UNMSM**

## Estructura
| Carpeta | Contenido |
|---|---|
| `CURSOR_BUILD.md` | Documento maestro de construcción (empezar aquí) |
| `docs/` | Propuesta, procedimientos del Minsa y bases del evento |
| `brand/` | Logo, íconos y colores |
| `prompts/` | Prompts de Gemma 4 (análisis de foto) y del agente de brigada |
| `data/` | Casos por distrito, límites distritales, semillas de demo y evaluación |
| `scripts/` | Conversión de datos, semillas y evaluación |
| `web/` | App Next.js; empieza vacía y la crea Cursor (ver `docs/crear_app_web.md`) |

## Cómo empezar
1. Abre esta carpeta en Cursor.
2. Pídele: *"Lee CURSOR_BUILD.md y empieza por la Fase 0."*
3. Completa `web/.env.local` según la sección 5 del documento maestro.
