# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated from CURSOR_BUILD.md: Next.js (App Router) + TypeScript + Tailwind CSS en `web/`, Supabase (Postgres + Storage), Leaflet, SDK `@google/genai`, zod, despliegue en Vercel (Root Directory = `web`).

## Users

- **Vecinos** de todo el Perú, en celulares Android de gama media o baja, a pleno sol y con datos limitados. Trabajo: reportar un posible criadero en menos de 30 segundos y saber qué hacer.
- **Personal de municipalidad o DIRIS/DIRESA**, en laptops. Trabajo: saber a dónde ir primero y por qué, con decisión humana.

## Product Purpose

**Barrio Sin Dengue** conecta vecinos con su municipalidad y autoridad sanitaria para encontrar y eliminar criaderos del zancudo *Aedes aegypti*. Los vecinos fotografían posibles criaderos; la IA (Gemma 4 vía API de Gemini) analiza la foto, identifica el recipiente y recomienda la acción oficial del Minsa. La autoridad recibe focos priorizados con fórmula transparente; un agente de brigada genera la ruta del día. La decisión siempre es humana.

Éxito de demo (Hackathon DevFest Lima 2026): flujo ciudadano + panel autoridad + PDF de brigadas en 3 minutos, sin caídas.

## Positioning

IA que ordena y explica criaderos con vocabulario oficial del Minsa, semáforo transparente (nunca oculta reportes) y pictogramas sticker de recipientes como señalética de barrio — no es un dashboard genérico ni una app que diagnostica síntomas.

## Operating Context

Hackathon DevFest Lima 2026 (GDG Lima), 12 de diciembre, UNMSM. Demo de 3 minutos. Datos de casos: CDC Minsa (fecha de corte visible). Contenido sanitario solo desde `docs/procedimientos_minsa_dengue.md` / `web/src/content/minsa.ts`.

## Capabilities and Constraints

- Interfaz en español del Perú, tono cercano.
- La IA no diagnostica, no evalúa síntomas ni muestra dosis.
- Privacidad: mapa público sin fotos; casa opción A no guarda foto; URLs firmadas para autoridad; claves API solo en servidor.
- Semáforo siempre con color + palabra + forma y desglose de prioridad.
- Usuario elige ubicación o distrito; no hay distrito por defecto.
- Respaldo determinista si falla el modelo; demo no puede caerse.
- Fuera de alcance: bot WhatsApp/Telegram, auth real con roles, push, tendencias, stock de vacunas, diagnóstico médico.

## Brand Commitments

- Nombre: **Barrio Sin Dengue**.
- Assets en `brand/` (logo, íconos, favicon).
- Dirección visual "señal de barrio" definida en CURSOR_BUILD.md §11: pictogramas sticker memorables; resto sobrio.
- Tokens: navy `#031C3E`, rojo `#EB1710`, amarillo `#F6CB2F`, verde `#56A303`, azul `#024D89`, agua `#D8F0FD`, cal `#F7F8FA`.
- Tipografía: Baloo 2 (títulos) + Atkinson Hyperlegible (texto).
- Vocabulario Minsa para acciones: escobillar y lavar, tapar, voltear, eliminar, cambiar por arena húmeda.

## Evidence on Hand

- `CURSOR_BUILD.md` (documento maestro)
- `docs/propuesta_barrio_sin_dengue_v2.md`, `docs/procedimientos_minsa_dengue.md`
- `brand/*`, `prompts/*`
- `data/processed/casos_distrito.csv` (82 distritos Lima, corte 10/12/2026)
- GeoJSON distrital pendiente de colocar en `data/geo/`

## Product Principles

1. Decisión humana: la IA prioriza y explica, nunca oculta reportes válidos.
2. Contenido sanitario solo del Minsa; cero invención médica.
3. Privacidad por diseño en fotos de vivienda.
4. Transparencia del semáforo y de la fórmula de prioridad.
5. Interfaz de señalética de barrio: clara a pleno sol, memorable en los pictogramas, sobria en todo lo demás.

## Accessibility & Inclusion

Contraste AA, foco visible, `prefers-reduced-motion`, áreas táctiles ≥ 44px, no bloquear zoom, tipografía Hyperlegible para baja visión, alternativa de lista al mapa, pin movible con teclado.
