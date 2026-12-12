# Barrio Sin Dengue — Documento de construcción para Cursor

> **Para Cursor:** este es el documento maestro. Léelo completo antes de escribir código. Construye por fases (sección 16) y no avances a la siguiente fase sin cumplir los criterios de aceptación de la actual. Ante una duda de negocio, consulta `docs/propuesta_barrio_sin_dengue_v2.md`. Para cualquier contenido sanitario, la fuente es `docs/procedimientos_minsa_dengue.md`, que sigue al Minsa. **No inventes contenido médico.**
>
> **Diseño:** activa el navegador emergente de Impeccable (*live mode*) para mostrar cada pantalla mientras la diseñas.

---

## 1. Qué es

**Barrio Sin Dengue** es una plataforma web ciudadana, abierta a todo el Perú. Los vecinos fotografían posibles criaderos del zancudo *Aedes aegypti* y la IA (**Gemma 4 vía la API de Gemini**) analiza cada foto: descarta las inútiles, identifica el tipo de recipiente y recomienda la acción oficial del Minsa. La municipalidad o la DIRIS recibe los focos de su jurisdicción priorizados con una fórmula transparente, y un **agente de brigada** genera la ruta del día. **La decisión siempre es humana.**

Contexto: Hackathon DevFest Lima 2026 (GDG Lima), sábado 12 de diciembre, UNMSM. Hay una sola jornada para construir y presentar una demo de 3 minutos.

---

## 2. Reglas no negociables

1. **Idioma:** toda la interfaz en **español del Perú**, con tono cercano y frases cortas.
2. **La IA no diagnostica.** No evalúa síntomas, no diagnostica y **no muestra dosis de medicamentos**. Solo muestra la tarjeta oficial de signos de alarma (sección 12) con enlace a gob.pe.
3. **Decisión humana.** La IA ordena y explica, pero **nunca elimina ni oculta** un reporte válido. La autoridad ve todos los niveles de prioridad.
4. **Semáforo con explicación.** Nunca se presenta como certeza. Siempre muestra *por qué* salió así: la explicación de la IA y el desglose de la fórmula.
5. **Privacidad:**
   - El mapa público muestra **íconos, nunca fotos**.
   - Las fotos de casa **opción A** (solo recomendaciones) **no se guardan**: se analizan y se descartan.
   - Las fotos de casa **opción B** (compartir con la autoridad) se guardan en un bucket privado y **solo las ve la autoridad**.
   - Todas las fotos se sirven a la autoridad con **URL firmadas**.
6. **Vocabulario oficial del Minsa** para las acciones: *escobillar y lavar, tapar, voltear, eliminar, cambiar por arena húmeda*. Debe aparecer el mensaje: **"Vaciar no basta: hay que escobillar las paredes, porque los huevos se quedan pegados."**
7. **Claves de API solo en el servidor.** Nunca uses una clave en el cliente. Todas las llamadas a modelos pasan por *route handlers*.
8. **Fecha de corte visible.** Toda cifra de casos muestra su fecha de corte y la fuente (CDC Minsa).

---

## 3. Stack

| Capa | Tecnología |
|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** |
| Estilos | **Tailwind CSS** + componentes propios (shadcn/ui opcional) |
| Mapa | **Leaflet** + `react-leaflet` + OpenStreetMap. El mapa se importa **dinámicamente sin SSR** |
| Geo | `@turf/boolean-point-in-polygon`, `@turf/distance` |
| Base de datos y archivos | **Supabase** (Postgres + Storage), accedido desde el servidor con la *service role key* |
| IA | **SDK `@google/genai`** (API de Gemini / Google AI Studio) |
| Validación | **zod** |
| PDF | `@react-pdf/renderer` (o `jspdf` si da problemas) |
| Despliegue | **Vercel** (Root Directory = `web`) |

La app vive en la carpeta **`web/`**. Créala ahí con `npx create-next-app@latest web --ts --tailwind --app --eslint --src-dir --import-alias "@/*"`, ejecutado desde la raíz del repo.

---

## 4. Estructura del repositorio

```
barrio-sin-dengue/
├── CURSOR_BUILD.md              ← este documento
├── README.md
├── .cursor/rules/barrio-sin-dengue.mdc
├── docs/                        ← propuesta, procedimientos Minsa, bases del evento
├── brand/                       ← logo.png, icono-512/192, favicon-32, colores.md
├── prompts/
│   ├── analisis_foto.md         ← prompt y esquema de Gemma 4 (usar tal cual)
│   └── agente_brigada.md        ← prompt y herramientas del agente
├── data/
│   ├── raw/                     ← Excel descargado de la sala del CDC
│   ├── processed/casos_distrito.csv
│   ├── geo/distritos_peru.geojson
│   ├── seed/                    ← reportes de demo + fotos de demo
│   └── eval/                    ← 20 fotos etiquetadas + labels.csv
├── scripts/
│   ├── convertir_sala_cdc.py    ← Excel del CDC → casos_distrito.csv
│   ├── seed.ts                  ← carga los reportes de demo en Supabase
│   └── evaluar.ts               ← mide la precisión de la IA con data/eval
└── web/                         ← app Next.js
    └── src/
        ├── app/
        │   ├── page.tsx                     (Modo Ciudadano: mapa)
        │   ├── reportar/page.tsx
        │   ├── revision-semanal/page.tsx    ("10 minutos contra el dengue")
        │   ├── info/page.tsx                (signos de alarma, fumigación, vacunación, canales)
        │   ├── autoridad/page.tsx           (panel)
        │   ├── autoridad/foco/[id]/page.tsx
        │   ├── autoridad/brigadas/page.tsx
        │   └── api/...                      (sección 8)
        ├── components/
        ├── lib/
        │   ├── gemini.ts      (cliente, llamadas y reintentos)
        │   ├── prioridad.ts   (fórmula, sección 9)
        │   ├── distritos.ts   (detección por punto en polígono)
        │   ├── casos.ts       (lectura de casos_distrito.csv)
        │   ├── agrupacion.ts  (duplicados y clusters)
        │   ├── ruta.ts        (orden de visita)
        │   └── supabase.ts
        └── content/minsa.ts   (textos oficiales fijos, sección 12)
```

Copia `brand/*` a `web/public/brand/` y `data/processed/casos_distrito.csv` y `data/geo/distritos_peru.geojson` a `web/src/data/`, o léelos en tiempo de build.

---

## 5. Variables de entorno (`web/.env.local`)

```
GEMINI_API_KEY=                       # Google AI Studio
GEMMA_MODEL=gemma-4-26b-a4b-it        # análisis de fotos (principal): Gemma 4 MoE, rápido, gratis
GEMMA_MODEL_ALT=gemma-4-31b-it        # alternativa si la evaluación muestra que acierta más
GEMINI_MODEL=gemini-3.5-flash-lite    # respaldo del análisis + agente de brigada (salida estructurada y function calling)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=            # solo en el servidor
DISTRITO_SEMILLAS=SAN JUAN DE LURIGANCHO   # solo para scripts/seed.ts: dónde se cargan los reportes de ejemplo (o PUENTE PIEDRA)
NEXT_PUBLIC_FECHA_CORTE_CASOS=2026-12-10
LIMITE_REPORTES_DIA=10
```

Crea también `web/.env.example` con las mismas claves vacías. **No subas `.env.local` a GitHub.**

> **Nota de cuota:** el nivel gratuito tiene límites por proyecto, que se ven en aistudio.google.com/rate-limit. Valores reportados a nov–dic 2026:
> - Gemma 4: ~30 solicitudes por minuto, ~14 400 por día y ~16 000 tokens por minuto.
> - Gemini 3.5 Flash-Lite: ~15 por minuto y ~500 por día.
> - Gemini 3.8 Flash: apenas ~20 por día, por eso **no se usa**.
>
> Los datos del nivel gratuito pueden usarse para mejorar los productos de Google.
>
> Para cuidar la cuota:
> - implementa la caché por hash de imagen;
> - no llames a la API desde la carga de semillas;
> - en el análisis con Gemma pide JSON en el prompt y valida con zod, porque la salida estructurada nativa está documentada para los modelos Gemini y no para Gemma.

---

## 6. Modelo de datos (Supabase, SQL)

Crea `web/supabase/migrations/001_init.sql`:

```sql
create extension if not exists "pgcrypto";

create type estado_foco as enum ('pendiente','en_intervencion','resuelto','descartado');
create type tipo_espacio as enum ('publico','casa');
create type semaforo as enum ('alta','media','baja');

-- Un foco es un lugar físico. Varios reportes cercanos se agrupan en un foco.
create table focos (
  id uuid primary key default gen_random_uuid(),
  lat double precision not null,
  lng double precision not null,
  ubigeo text,
  departamento text, provincia text, distrito text,
  espacio tipo_espacio not null,
  visible_en_mapa boolean not null default true,   -- false para casa (opción B)
  tipo_recipiente text not null,
  accion_recomendada text not null,
  confianza_ia numeric not null,
  explicacion_ia text,
  confirmaciones int not null default 0,
  prioridad numeric not null default 0,
  semaforo semaforo not null default 'baja',
  desglose_prioridad jsonb,
  estado estado_foco not null default 'pendiente',
  foto_despues_path text,
  es_demo boolean not null default false,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table reportes (
  id uuid primary key default gen_random_uuid(),
  foco_id uuid references focos(id) on delete cascade,
  dispositivo_id text not null,           -- id anónimo guardado en localStorage
  foto_path text,                         -- null en casa opción A (no se guarda)
  foto_hash text,
  analisis jsonb not null,                -- respuesta validada de Gemma
  consentimiento jsonb,                   -- {opcion:'A'|'B', acepto:true, fecha, texto_version}
  es_demo boolean not null default false,
  creado_en timestamptz not null default now()
);

create table confirmaciones (
  id uuid primary key default gen_random_uuid(),
  foco_id uuid references focos(id) on delete cascade,
  dispositivo_id text not null,
  creado_en timestamptz not null default now(),
  unique (foco_id, dispositivo_id)
);

create table historial_estados (
  id uuid primary key default gen_random_uuid(),
  foco_id uuid references focos(id) on delete cascade,
  estado_anterior estado_foco, estado_nuevo estado_foco not null,
  nota text, autoridad text,
  creado_en timestamptz not null default now()
);

create table rechazos (
  id uuid primary key default gen_random_uuid(),
  dispositivo_id text not null,
  motivo text,
  creado_en timestamptz not null default now()
);

create index on focos (ubigeo);
create index on focos (estado);
create index on reportes (dispositivo_id, creado_en);

-- Seguridad: se bloquea el acceso directo desde el cliente. Solo el servidor (service role) lee y escribe.
alter table focos enable row level security;
alter table reportes enable row level security;
alter table confirmaciones enable row level security;
alter table historial_estados enable row level security;
alter table rechazos enable row level security;
```

**Storage:** crea un bucket privado llamado `fotos`, con las rutas `reportes/{foco_id}/{reporte_id}.jpg` y `despues/{foco_id}.jpg`. La autoridad ve las fotos con URL firmadas de 10 minutos.

> **Nota para el pitch:** en producción la autoridad tendría inicio de sesión con roles y RLS por jurisdicción. En la demo, un selector de distrito reemplaza al inicio de sesión.

---

## 7. Flujos

### 7.1 Reporte ciudadano
1. Abre `/reportar`. Toma o sube una foto (`<input type="file" accept="image/*" capture="environment">`).
2. **En el cliente**, se comprime la imagen a un lado máximo de 1280 px y JPEG con calidad 0,8. Se eliminan los metadatos EXIF.
3. Ubicación: se usa la geolocalización del navegador y el vecino puede ajustar un pin en el mapa. Si la rechaza, elige el distrito en una lista y ubica el pin.
4. Elige **Espacio público** o **Es en mi casa**. Si elige casa, se muestra el consentimiento con las opciones A y B (sección 12.4).
5. `POST /api/analizar` envía la imagen y devuelve el análisis validado.
   - Si `es_valida = false`, se muestra el motivo y el botón **"Tomar otra foto"**. Se registra en `rechazos`.
6. Pantalla de resultado: semáforo preliminar, explicación, tipo de recipiente, acción oficial con su ícono y el mensaje "vaciar no basta".
7. Si es público o casa B, `POST /api/reportes` aplica la agrupación de duplicados (sección 9.3), crea o actualiza el foco, sube la foto y recalcula la prioridad. Se confirma al vecino: **"Tu reporte llegó a [Municipalidad de X]"**.
8. Si es casa A, no se llama a `/api/reportes` y se muestra: **"Tu foto no se guardó. Solo tú viste este análisis."**

### 7.2 Mapa ciudadano (`/`)
- Al abrir, pide la ubicación y centra en el vecino. **Si no la comparte, muestra el mapa del Perú y una hoja "¿Dónde estás?" con un buscador de distrito.** No hay ningún distrito impuesto por defecto.
- Guarda el último distrito elegido en localStorage para la próxima visita.
- El vecino puede mover el mapa o cambiar de distrito en cualquier momento con el buscador de la barra superior.
- Encabezado del distrito visible en el centro del mapa: **casos, incidencia por 100 mil y fallecidos**, con la fuente en texto corrido: "Datos del CDC Minsa al 10 de diciembre de 2026".
- Marcadores de focos públicos con el color del semáforo y un ícono de estado: reportado, en intervención o resuelto. Nunca muestra fotos.
- Al tocar un marcador se abre una ficha con el tipo de recipiente, el estado, las confirmaciones y el botón **"Sigue ahí"**.
- Botón flotante principal: **"Reportar posible criadero"**.
- Tarjeta fija y plegable: **"¿Tienes fiebre? Conoce los signos de alarma"**, que lleva a `/info`.

### 7.3 Panel de autoridad (`/autoridad`)
- Selector de jurisdicción: departamento → provincia → distrito. Recuerda la última elección (en la URL y en localStorage). La primera vez, pide elegir.
- Columna izquierda: lista de focos ordenados por prioridad, con filtros por semáforo, estado y tipo. Se muestran **todos**, incluidos los de prioridad baja.
- Columna derecha: mapa de la jurisdicción. Incluye los focos de casa opción B con un ícono distinto ("vivienda, con consentimiento").
- KPI superiores: focos pendientes, en intervención, resueltos esta semana y casos del distrito.
- Ficha del foco (`/autoridad/foco/[id]`):
  - fotos con URL firmadas;
  - análisis de la IA;
  - **desglose de la prioridad** como barras con los 4 factores y sus pesos;
  - confirmaciones vecinales;
  - historial de estados;
  - cambio de estado. Para pasar a **Resuelto** es obligatorio subir la foto del después; la acción de **Descartado** pide una nota.
- Cada cambio de estado se refleja en el mapa ciudadano.

### 7.4 Agente de brigada (`/autoridad/brigadas`)
- Entradas: número de brigadas (1 a 5), punto de partida (centro de salud o municipalidad, como pin) y prioridad mínima.
- Proceso (sección 10): el agente obtiene los focos, los agrupa en N grupos por cercanía, ordena la ruta de cada grupo y redacta las instrucciones.
- Salida: un mapa con una ruta de color distinto por brigada, una lista ordenada con la acción por foco y el botón **"Descargar PDF del día"**.

### 7.5 Revisión semanal (`/revision-semanal`)
Es la versión digital de la ficha oficial del Minsa **"10 minutos contra el dengue"**.
- Es una lista de verificación por ambientes con los criaderos de la sección 12.2. En cada punto el vecino marca "Revisado, sin agua", "Lo escobillé y tapé" o "Lo eliminé".
- Al final muestra un resumen y el botón **"Recordármelo la próxima semana"**, que guarda la fecha en localStorage.
- No se envía nada al servidor.

---

## 8. API (route handlers en `web/src/app/api/`)

| Método y ruta | Qué hace |
|---|---|
| `POST /api/analizar` | Recibe una imagen JPEG (multipart). Calcula su hash; si ya existe en caché, devuelve ese análisis. Llama a Gemma 4 con `prompts/analisis_foto.md`, valida con zod y reintenta 1 vez si el JSON no es válido. Si Gemma falla dos veces, recurre a `GEMINI_MODEL` con el mismo prompt. Devuelve el `Analisis`. |
| `POST /api/reportes` | Recibe `{analisis, lat, lng, espacio, consentimiento?, foto}`. Verifica el límite diario por `dispositivo_id`, detecta el distrito, agrupa duplicados, guarda, recalcula la prioridad y devuelve `{foco, autoridad}`. |
| `GET /api/focos?bbox=…` | Focos públicos visibles del área del mapa, sin rutas de fotos. |
| `POST /api/focos/[id]/sigue-ahi` | Una confirmación por dispositivo. Recalcula la prioridad. |
| `GET /api/autoridad/focos?ubigeo=…` | Todos los focos de la jurisdicción, con URL firmadas. |
| `PATCH /api/autoridad/focos/[id]` | Cambia el estado, guarda el historial y exige la foto del después para `resuelto`. |
| `GET /api/distrito?lat=&lng=` | Devuelve `{ubigeo, departamento, provincia, distrito, casos, incidencia, fallecidos, fecha_corte}`. |
| `POST /api/brigadas/plan` | Ejecuta el agente (sección 10) y devuelve el plan. |
| `POST /api/brigadas/pdf` | Genera el PDF del plan. |

Todas las rutas validan la entrada con zod y responden errores en español entendible.

---

## 9. Lógica de negocio

### 9.1 Esquema del análisis (`lib/gemini.ts`)
```ts
const Analisis = z.object({
  es_valida: z.boolean(),
  motivo_rechazo: z.enum(['borrosa','oscura','no_relacionada','persona_en_primer_plano','sin_recipiente_visible']).nullable(),
  tipo_recipiente: z.enum(['tanque_cisterna','balde_bidon_cilindro','llanta','botella_lata_envase','florero','bebedero_animales','planta_acuatica_bambu','maceta_plato','canaleta_techo','piscina_armable','inservibles_acumulados','charco_agua_estancada','otro']).nullable(),
  agua_visible: z.enum(['si','no','no_se_puede_determinar']),
  tiene_tapa: z.enum(['si','no','no_aplica','no_se_puede_determinar']),
  larvas_visibles: z.enum(['si','no','no_se_puede_determinar']),
  confianza_ia: z.number().min(0).max(1),
  explicacion: z.string().max(240),
  accion_recomendada: z.enum(['escobillar_lavar_y_tapar','tapar','voltear','eliminar','cambiar_por_arena_humeda','cambiar_agua_diario','reportar_a_autoridad']).nullable(),
});
```
El prompt completo está en `prompts/analisis_foto.md`. Cárgalo desde el archivo, sin reescribirlo.

### 9.2 Prioridad (`lib/prioridad.ts`), transparente y determinista
```
ia            = confianza_ia × (agua_visible=='si' ? 1 : agua_visible=='no_se_puede_determinar' ? 0.7 : 0.4)
vecinos       = min(confirmaciones / 5, 1)
incidencia    = min(incidencia_distrito_x100mil / 1000, 1)   // si no hay dato, 0.3
recencia      = max(0, 1 − dias_desde_ultimo_reporte / 14)

prioridad = 0.50·ia + 0.20·vecinos + 0.20·incidencia + 0.10·recencia

semáforo:  ≥ 0.60 → alta (rojo) · ≥ 0.35 → media (amarillo) · < 0.35 → baja (verde)
```
Si `larvas_visibles == 'si'`, se suma +0.10, con un tope de 1. Guarda el resultado en `desglose_prioridad` como `{ia, vecinos, incidencia, recencia, bonus_larvas, pesos}` y muéstralo siempre en la ficha. Exporta las constantes en un solo objeto `PESOS` para poder ajustarlas.

### 9.3 Duplicados (`lib/agrupacion.ts`)
Un reporte nuevo se suma a un foco existente si se cumplen tres condiciones:
- el foco está a menos de **30 m**;
- se creó en las **últimas 48 horas** o sigue en estado pendiente o en intervención;
- tiene el mismo `espacio`.

En ese caso se agrega el reporte al foco, se suma una confirmación y se recalcula. Si no se cumplen, se crea un foco nuevo.

### 9.4 Antiabuso
- Máximo `LIMITE_REPORTES_DIA` por `dispositivo_id` cada 24 horas.
- Si un dispositivo acumula 5 rechazos en un día, se pausan sus reportes 1 hora y se muestra un mensaje amable.
- Una sola confirmación "Sigue ahí" por foco y dispositivo.

### 9.5 Distritos (`lib/distritos.ts`, `lib/casos.ts`)
- Carga `distritos_peru.geojson` una vez en memoria del servidor y resuelve el distrito con punto en polígono.
- `casos_distrito.csv` usa la clave normalizada `DEPARTAMENTO|PROVINCIA|DISTRITO` (mayúsculas, sin tildes y con espacios simples), porque la sala del CDC no trae ubigeo. Cruza esa clave con los nombres del GeoJSON con la misma normalización. Si un distrito no tiene casos registrados, devuelve 0 casos e incidencia null.
- Lima Metropolitana aparece en la sala por DIRIS, pero en la tabla por distrito figura como departamento **LIMA**, provincia **LIMA**. Usa la tabla por distrito.

### 9.6 Jurisdicción
- La **autoridad local** es "Municipalidad Distrital de {distrito}".
- La **autoridad sanitaria**: en Lima Metropolitana, la DIRIS correspondiente; en las regiones, la DIRESA o GERESA del departamento.
- Para Lima, crea un mapa simple `distrito → DIRIS` en `lib/jurisdiccion.ts`. Si un distrito no está, muestra solo la municipalidad.

> **Verificar:** SJL corresponde a la DIRIS Lima Centro y Puente Piedra a la DIRIS Lima Norte. No inventes el resto: si no estás seguro de un distrito, déjalo fuera del mapa.

---

## 10. Agente de brigada (track de Agentes)

Usa **`GEMINI_MODEL` con *function calling***. Las herramientas son **funciones deterministas** de nuestro código, y el modelo las orquesta y redacta las instrucciones. El prompt y la definición de herramientas están en `prompts/agente_brigada.md`.

| Herramienta | Implementación |
|---|---|
| `listar_focos(ubigeo, prioridad_minima, estados)` | Consulta en Supabase |
| `agrupar_focos(focos, n_brigadas)` | k-means sobre lat/lng (k = n_brigadas, 20 iteraciones, semilla fija) en `lib/ruta.ts` |
| `ordenar_ruta(grupo, inicio)` | Vecino más cercano y luego una pasada de 2-opt, con distancia de `@turf/distance` |
| `resumen_distrito(ubigeo)` | Casos e incidencia de `lib/casos.ts` |

El modelo devuelve JSON con este formato:
`{ brigadas: [{ nombre, focos_ordenados: [{id, accion, nota_breve}], distancia_km, tiempo_estimado_min }], resumen_del_dia, recomendaciones_generales }`

- `tiempo_estimado_min` = distancia a 4 km/h a pie + 12 minutos por foco.
- **Si la llamada al modelo falla, genera el mismo plan solo con las funciones deterministas y una plantilla de texto.** La demo no puede caerse.

El **PDF** incluye logo, fecha, jurisdicción, resumen de casos, una tabla por brigada (orden, dirección aproximada o coordenadas, tipo, acción, prioridad) y un espacio para firma del responsable.

---

## 11. Diseño del MVP (frontend y backend)

> Esta sección manda sobre cualquier plantilla por defecto. Antes de construir cada pantalla, revisa que no se parezca a "una app genérica de reportes". Muéstrala en el navegador emergente de Impeccable, toma una captura, critícala con la lista de 11.10 y corrige antes de seguir.

### 11.1 Dirección de diseño: "señal de barrio"
- **Tema:** prevención del dengue en barrios peruanos. Los protagonistas visuales son **los recipientes** (tanques, llantas, baldes, floreros) y **el mapa del barrio**. No son gráficos abstractos ni ilustraciones de virus.
- **Público:**
  - **Vecinos de todas las edades**, en celulares Android de gama media o baja, con datos móviles limitados y a pleno sol.
  - **Personal de la municipalidad o la DIRIS**, en laptops, que necesita decidir rápido.
- **Tarea principal:**
  - Del vecino: **reportar en menos de 30 segundos y saber qué hacer**.
  - De la autoridad: **saber a dónde ir primero y por qué**.
- **Personalidad:** sale del logo, que es un sticker con borde blanco grueso, contorno navy y tipografía redondeada. Traducido a la interfaz: cercana, clara y con carácter de **señalética pegada en la pared del barrio**. No es una app de salud fría ni un dashboard corporativo.
- **El elemento memorable (gastar la audacia aquí y solo aquí):** el **set de pictogramas de criaderos** en estilo sticker. Cada tipo de recipiente del Minsa tiene su pictograma, y ese pictograma **es el marcador del mapa**, con el color del semáforo en el borde. Todo lo demás de la interfaz es sobrio y disciplinado.

**Lo que NO hacer** (señales de interfaz genérica):
- tarjetas idénticas con la misma sombra gris suave;
- degradados decorativos;
- etiquetas en MAYÚSCULAS con espaciado amplio sobre cada título;
- textos unidos con puntos medios ("A · B · C");
- flechas "→" pegadas a los botones;
- números grandes con etiqueta pequeña como recurso de relleno;
- fuentes monoespaciadas para datos;
- animaciones de entrada en cada sección.

### 11.2 Tokens de color
| Token | Hex | Rol |
|---|---|---|
| `navy` | `#031C3E` | Texto, contornos de stickers, barra superior |
| `rojo` | `#EB1710` | Acción principal ("Reportar criadero") y semáforo alto |
| `amarillo` | `#F6CB2F` | Semáforo medio (siempre con texto navy encima, nunca blanco) |
| `verde` | `#56A303` | Semáforo bajo y "Resuelto" |
| `azul` | `#024D89` | Modo Autoridad, enlaces y estados "en intervención" |
| `agua` | `#D8F0FD` | Fondo de zonas informativas sobre agua y criaderos (sale del ala del zancudo del logo) |
| `cal` | `#F7F8FA` | Fondo general |
| `blanco` | `#FFFFFF` | Superficies y borde de stickers |

**Reglas de color:**
- El rojo se reserva para **una sola acción principal por pantalla** y para el semáforo alto. No se usa en decoración.
- **El semáforo nunca depende solo del color.** Siempre lleva palabra ("Prioridad alta") e ícono o forma (alta = rombo, media = triángulo, baja = círculo).
- Verifica que todos los textos tengan contraste AA. Ojo: el blanco sobre amarillo no pasa.

### 11.3 Tipografía
- **Títulos:** **Baloo 2** (600–800). Es redondeada y gruesa, en la misma familia visual que las letras del logo. Úsala solo en títulos, botones principales y el nombre del distrito.
- **Texto:** **Atkinson Hyperlegible** (400 y 700). Fue diseñada para baja visión: sirve a adultos mayores y a la lectura a pleno sol.
- Cárgalas con `next/font/google`, con `display: 'swap'` y solo los pesos usados.
- **Escala en móvil:** 15/17/20/24/30 px. Interlineado de 1,5 en texto y 1,15 en títulos. Líneas de menos de 70 caracteres.
- **Escritura:** mayúscula inicial solo al comienzo de la frase, como corresponde en español. **Nada en MAYÚSCULAS completas**, salvo siglas (DIRIS, CDC).
- Usa cifras tabulares (`tabular-nums`) en tablas y contadores del Modo Autoridad.
- Aplica `text-wrap: balance` en los títulos.

### 11.4 Estilo de componentes
- **Sticker** (pictogramas, marcadores, botón principal y sello del semáforo): borde blanco de 3 px, contorno navy de 2 px y **sombra dura desplazada** (`2px 3px 0 #031C3E`), nunca sombra difusa gris.
- **Superficies** (paneles y hojas inferiores): fondo blanco, sin sombra o con un borde de 1 px `#031C3E1A`.
- **Radios con jerarquía:** 999 px en botones y chips, 16 px en hojas y paneles, 8 px en campos y celdas. No uses el mismo radio en todo.
- **Botón principal:** alto de 56 px en móvil, ancho completo, con verbo de acción claro.
- **Íconos de interfaz:** usa *lucide-react* con trazo de 2 px. Los **pictogramas de criaderos** son SVG propios, creados en `src/components/pictogramas/`. Son 13, uno por cada `tipo_recipiente`, más uno de rechazo, con trazos simples y relleno plano. Deben reconocerse a 28 px.

### 11.5 Pantallas (wireframes)

**Ciudadano: mapa (`/`), móvil.** El mapa ocupa toda la pantalla y es el protagonista.
```
┌──────────────────────────────┐
│ [icono] Barrio Sin Dengue  [Ciudadano|Autoridad] │
├──────────────────────────────┤
│ Puente Piedra                 │  ← nombre del distrito en Baloo
│ 2 170 casos de dengue (CDC Minsa, 10 de diciembre) │
│                               │
│      MAPA  (marcadores =      │
│       pictogramas sticker)    │
│                               │
│ ┌──────────────────────────┐  │
│ │ ¿Fiebre? Signos de alarma │  │  ← franja plegable, fondo agua
│ └──────────────────────────┘  │
│ [  Reportar criadero  ] (rojo)│  ← fijo abajo, respeta safe-area
└──────────────────────────────┘
```
- **Sin ubicación:** se muestra el mapa del Perú con una **hoja inferior** que dice "¿Dónde estás?", un buscador de distrito y el botón "Usar mi ubicación".
- **Al tocar un marcador:** se abre una hoja inferior con el pictograma grande, el tipo, el estado, "Reportado hace 2 días", las confirmaciones y el botón **"Sigue ahí"**.

**Ciudadano: reportar (`/reportar`).** Es una secuencia real, así que **sí** lleva pasos numerados: 1 Foto, 2 Ubicación, 3 ¿Dónde está?, 4 Resultado.
```
Paso 1  [ visor de cámara / Tomar foto ] [Elegir de la galería]
Paso 2  mini mapa con pin arrastrable + "Mover el pin" (alternativa con botones para teclado)
Paso 3  dos opciones grandes: "En la calle o un espacio público" / "En mi casa"
         → si es casa: consentimiento A/B (sección 12.4) en radios grandes
Paso 4  Resultado (ver abajo)
```
**Pantalla de resultado.** Es el momento clave de la demo.
```
┌──────────────────────────────┐
│  [foto del vecino, recortada] │
│   ⬤ sticker del pictograma    │  ← el sticker "se pega" sobre la foto
│                               │
│  Llanta con agua acumulada     │  (Baloo, 24 px)
│  ◆ Prioridad alta              │  (sello del semáforo)
│  "Se ve una llanta a la intemperie con agua…"  │
│ ┌──────────────────────────┐  │
│ │ Qué hacer: Elimínalo…     │  │  ← fondo agua, texto oficial
│ │ Vaciar no basta: escobilla│  │
│ └──────────────────────────┘  │
│  Tu reporte llegó a la Municipalidad de Puente Piedra │
│ [ Volver al mapa ]  [ Reportar otro ]                 │
└──────────────────────────────┘
```

**Autoridad: panel (`/autoridad`), escritorio.** Es más denso y sobrio, con el azul como acento y sin stickers salvo en los marcadores.
```
┌───────────────┬─────────────────────────────────────────┐
│ Jurisdicción  │  KPI en línea: 18 pendientes  6 en intervención  9 resueltos esta semana │
│ [selector]    ├──────────────────────┬──────────────────┤
│ Filtros:      │ Lista priorizada      │   MAPA            │
│ semáforo      │ ◆ Llanta      0,82    │                   │
│ estado        │ ▲ Tanque      0,55    │                   │
│ tipo          │ ● Florero     0,30    │                   │
│ [Planificar   │ (filas, no tarjetas)  │                   │
│  brigadas]    │                       │                   │
└───────────────┴──────────────────────┴──────────────────┘
```
- Los filtros y el foco seleccionado **se reflejan en la URL** (`?semaforo=alta&foco=…`).
- **Ficha del foco:**
  - el **desglose de prioridad** como 4 barras horizontales con valor y peso;
  - el **historial** como línea de tiempo vertical;
  - las acciones de estado como botones explícitos: "Marcar en intervención", "Marcar resuelto (subir foto del después)" y "Descartar".

**Autoridad: brigadas (`/autoridad/brigadas`).** Formulario corto a la izquierda y mapa con rutas a la derecha. Cada brigada tiene un color distinto entre azul, navy, un verde oscuro y un morado, nunca rojo, amarillo ni verde semáforo, para no confundirlas con la prioridad. Debajo va la lista ordenada y el botón "Descargar plan del día (PDF)".

### 11.6 Movimiento
- **Un solo momento orquestado:** cuando llega el análisis, una línea de "escaneo" recorre la foto en 0,8 s y luego el sticker del pictograma **se pega** con un pequeño rebote (escala de 1,15 a 1 y rotación de −6° a −3°). Después aparecen el sello del semáforo y la acción.
- Fuera de ese momento, solo hay movimiento como respuesta a acciones: abrir hojas inferiores, confirmar "Sigue ahí" o cambiar de estado.
- Anima solo `transform` y `opacity`. Nunca uses `transition: all`.
- Con `prefers-reduced-motion`, todo aparece sin animación.

### 11.7 Escritura en la interfaz
- **Trato de "tú"**, en voz activa, con frases cortas en español peruano neutro.
- **Los botones dicen exactamente lo que hacen**, y el mismo nombre se mantiene en todo el flujo:
  - botón "Enviar reporte" → aviso "Reporte enviado";
  - botón "Marcar resuelto" → aviso "Foco marcado como resuelto".
- **Mensajes de error que indican cómo seguir:** por ejemplo, "La foto salió muy oscura. Tómala con más luz o acércate al recipiente." No uses disculpas ni mensajes vagos.
- **Estados vacíos que invitan a actuar:** por ejemplo, "Aún no hay reportes en tu zona. Si ves un recipiente con agua, repórtalo."
- **Estados de carga que terminan en "…":** "Analizando tu foto…", "Calculando rutas…".
- **Números y fechas con `Intl`** y configuración `es-PE`: "2 170 casos", "10 de diciembre de 2026".
- Envuelve en `translate="no"` los nombres de marca y las siglas.

### 11.8 Accesibilidad y calidad mínima (obligatorio)
- **HTML semántico:**
  - `<button>` para acciones y `<Link>` para navegación;
  - nunca `<div onClick>`;
  - jerarquía de títulos correcta y enlace "Saltar al contenido".
- **Botones de solo ícono** con `aria-label`. **Íconos decorativos** con `aria-hidden`.
- **Foco visible** con `focus-visible:ring-4 ring-azul/40`. Nunca `outline-none` sin reemplazo.
- **Mapa:**
  - la lista de focos es una alternativa accesible al mapa;
  - el pin se puede mover con botones (↑ ↓ ← →) además de arrastrarlo.
- **Campos y avisos:** todos los campos con `<label>`. Los avisos usan `aria-live="polite"`.
- **Imágenes:** con `width` y `height` explícitos y `alt` descriptivo. Las fotos de vecinos llevan el alt "Foto del posible criadero reportado".
- **Celular:**
  - `touch-action: manipulation`;
  - áreas táctiles de al menos 44 × 44 px;
  - `env(safe-area-inset-bottom)` en el botón fijo;
  - `overscroll-behavior: contain` en las hojas inferiores;
  - **nunca bloquear el zoom** (sin `maximum-scale=1`).
- **Metadatos:** `<meta name="theme-color" content="#031C3E">` y manifiesto PWA con los íconos de `brand/`.
- **Rendimiento en gama baja:**
  - el mapa se importa dinámicamente;
  - las imágenes se comprimen en el cliente antes de subir;
  - las listas de más de 50 elementos se virtualizan;
  - el JS inicial de la página ciudadana pesa menos de 200 KB sin contar el mapa.
- **Acciones destructivas:** "Descartar" un foco pide confirmación con nota obligatoria.

### 11.9 Arquitectura del backend
**Capas** (dentro de `web/src/`):
```
app/api/**/route.ts   → solo: leer la petición, validar con zod, llamar al servicio, responder
server/servicios/     → casos de uso: analizarFoto, crearReporte, cambiarEstado, planificarBrigadas
server/repositorios/  → acceso a Supabase (una función por consulta, sin lógica de negocio)
server/ia/            → cliente Gemini/Gemma, prompts, validación, reintentos, caché y respaldo
lib/                  → funciones puras y testeables: prioridad, agrupación, ruta, distritos, casos
content/              → textos oficiales del Minsa
```
- Todo lo que está en `server/` importa `"server-only"` para que nunca llegue al cliente.

**Convenciones de la API:**
- Respuesta de éxito: `{ ok: true, data }`.
- Respuesta de error: `{ ok: false, error: { codigo, mensaje } }`, donde `mensaje` está en español y es apto para mostrar al vecino. Los códigos HTTP se usan correctamente (400, 404, 409, 429, 500).
- **Idempotencia:** el cliente genera un `reporte_id` (UUID) antes de enviar. Si llega dos veces, por ejemplo por una red mala, no se duplica.
- **Tiempos límite:** 20 s para el análisis de foto y 30 s para el agente. Al vencer, se usa el respaldo (Gemini o la ruta determinista) y se informa al usuario con un mensaje claro.
- **Caché del análisis** por hash SHA-256 de la imagen, guardada en una tabla `cache_analisis` o en memoria. Así no se gasta cuota repitiendo fotos.

**Configuración central** en `server/config.ts`:
- lee y valida las variables de entorno con zod al arrancar;
- falla rápido con un mensaje claro si falta una clave.

**Seguridad:**
- solo la *service role key* del servidor accede a la base de datos;
- límite diario por dispositivo;
- tamaño máximo de foto de 5 MB;
- solo `image/jpeg`, `image/png` o `image/webp`;
- URL firmadas de 10 minutos;
- nada de datos personales en los logs (ni coordenadas exactas de viviendas ni fotos).

**Logs** estructurados con `console.info(JSON.stringify({evento, duracion_ms, modelo, ok}))` para medir la latencia de la IA durante la demo.

**Pruebas** con *vitest* para las funciones puras de `lib/`:
- `prioridad`: los pesos suman 1, y los umbrales del semáforo se aplican bien;
- `agrupacion`: 30 m y 48 h;
- `ruta`: k-means determinista y una ruta que visita todos los focos;
- `distritos`: un punto conocido en SJL y otro en Puente Piedra se detectan bien;
- `casos`: la normalización de nombres funciona.

Agrega también **`GET /api/salud`**, que devuelve si responden Supabase y Gemini, para revisarlo antes de subir al escenario.

### 11.10 Lista de autocrítica (antes de cerrar cada fase)
- [ ] ¿El pictograma sticker es claramente lo memorable, y todo lo demás está tranquilo?
- [ ] ¿Hay alguna tarjeta, sombra difusa, degradado, MAYÚSCULA o "→" que sobre? Quítalo.
- [ ] ¿El semáforo se entiende sin color?
- [ ] ¿Se lee bien en un celular pequeño a pleno sol y con letra grande activada?
- [ ] ¿Cada botón dice exactamente lo que hace, y su aviso usa la misma palabra?
- [ ] ¿Hay foco visible al navegar con teclado? ¿Se respeta `prefers-reduced-motion`?
- [ ] ¿Los errores dicen cómo seguir?
- [ ] Como recomienda Chanel, antes de salir mírate al espejo y quítate un accesorio: **quita un elemento decorativo**.

---

## 12. Contenido oficial fijo (`src/content/minsa.ts`)

Copia estos textos **tal cual**. Su fuente es gob.pe; el detalle está en `docs/procedimientos_minsa_dengue.md`.

### 12.1 Signos de alarma
**Título:** "Si tienes o tuviste fiebre, acude de inmediato al establecimiento de salud más cercano si aparece UNA de estas señales, aunque la fiebre haya bajado:"
- Dolor abdominal intenso y continuo.
- Vómitos persistentes (3 o más en 6 horas).
- Sangrado de encías, nariz o mucosas, sangre en la orina o moretones en la piel.
- Somnolencia, decaimiento extremo o irritabilidad.
- Hinchazón o acumulación de líquidos.
- Dificultad para respirar.

**"No te automediques."** Evita aspirina, ibuprofeno, naproxeno, diclofenaco, corticoides e ivermectina: aumentan el riesgo de sangrado.

**Enlace:** "Más información oficial" → https://www.gob.pe/41804-que-es-el-dengue-sintomas-y-signos

### 12.2 Criaderos frecuentes (para la revisión semanal y la ayuda)
- Tanques y cisternas sin tapa
- Baldes, bidones y cilindros
- Lavatorios
- Bebederos de animales
- Floreros (en casa y en cementerios)
- Plantas acuáticas y bambú
- Platos de macetas
- Llantas
- Botellas, latas y envases en desuso
- Canaletas y techos con agua
- Piscinas armables sin mantenimiento
- Cáscaras de coco o de frutas grandes
- Cercos con pedazos de botellas

### 12.3 Acciones (textos por `accion_recomendada`)
| Código | Texto para el vecino |
|---|---|
| `escobillar_lavar_y_tapar` | "Vacíalo, escobilla bien las paredes por dentro, lávalo y tápalo herméticamente." |
| `tapar` | "Tápalo herméticamente para que el zancudo no ponga huevos." |
| `voltear` | "Ponlo boca abajo para que no acumule agua de lluvia." |
| `eliminar` | "Elimínalo: si no lo usas, sácalo de la casa y deséchalo." |
| `cambiar_por_arena_humeda` | "Cambia el agua del florero por arena húmeda." |
| `cambiar_agua_diario` | "Cambia el agua todos los días y frota las paredes del recipiente." |
| `reportar_a_autoridad` | "No es algo que puedas resolver solo: tu reporte llegó a la autoridad de tu distrito." |

Mensaje fijo: **"Vaciar no basta: hay que escobillar las paredes, porque los huevos se quedan pegados."**
Nota: **"El larvicida que aplica el personal de salud no reemplaza el lavado, el escobillado ni el tapado."**

### 12.4 Consentimiento (foto en casa), versión `v1`
> **¿Qué quieres hacer con esta foto de tu vivienda?**
> **A. Solo quiero recomendaciones.** La IA analiza tu foto, te dice qué hacer y **la foto no se guarda**.
> **B. Quiero compartirla con la autoridad.** Autorizo que la municipalidad y la autoridad de salud de mi distrito vean esta foto y su ubicación para una posible inspección. No aparecerá en el mapa público. Puedo pedir que se borre cuando quiera.
> *Tratamos tus datos según la Ley N.° 29733 de Protección de Datos Personales. En esta demo, el análisis usa la API de Google Gemini.*

### 12.5 Si programan una fumigación (en `/info`)
- **Antes:** cubre platos y alimentos; guarda ropa y sábanas; cierra el gas y desenchufa los artefactos; saca a las mascotas; cierra puertas y ventanas.
- **Durante:** toda la familia sale de la casa por 1 hora.
- **Después:** abre puertas y ventanas; espera media hora más antes de entrar; limpia las superficies y lava la vajilla.

### 12.6 Vacunación (en `/info`)
"Vacuna gratuita (Qdenga) para personas de **6 a 20 años** que viven en zonas priorizadas, según la dirección de su DNI. Son 2 dosis con 3 meses de intervalo. No pueden vacunarse gestantes ni personas con defensas bajas." Enlace: https://www.gob.pe/77607-que-es-el-dengue-vacunacion-contra-el-dengue-en-regiones-priorizadas

### 12.7 Canales oficiales (pie de página)
Muéstralos como una lista de tres filas, cada una con su ícono, nunca unidos con puntos medios:
- Línea **113, opción 1** (24 horas)
- WhatsApp o Telegram: **952 842 623** o **955 557 000**
- Correo: **infosalud@minsa.gob.pe**

---

## 13. Datos

| Archivo | Cómo se obtiene |
|---|---|
| `data/raw/sala_cdc_distritos.xlsx` | Se descarga manualmente de https://app7.dge.gob.pe/maps2/sala_diaria_dengue.html, pestaña **"Por distrito"**, botón **"Descargar indicadores en excel"**. |
| `data/processed/casos_distrito.csv` | Lo genera `scripts/convertir_sala_cdc.py`. Columnas: `clave,departamento,provincia,distrito,casos,incidencia_x100mil,fallecidos,fecha_corte`. |
| `data/geo/distritos_peru.geojson` | Límites distritales del Perú con ubigeo. Busca un GeoJSON público (por ejemplo, un repositorio de GitHub derivado de INEI), **simplifícalo** con mapshaper a menos de 5 MB y documenta la fuente en `data/geo/README.md`. |
| `data/seed/` | Ver `data/seed/README.md`. |
| `data/eval/` | 20 fotos etiquetadas por el equipo, con sus etiquetas en `labels.csv`. |

**`scripts/convertir_sala_cdc.py`:** lee el Excel con pandas, detecta la fila de encabezados, propaga hacia abajo el departamento y la provincia si vienen en celdas combinadas, normaliza la clave y escribe el CSV. **Ya existe un CSV de respaldo** en `data/processed/casos_distrito.csv` con los 82 distritos del departamento de Lima (corte del 10/12/2026). El script lo reemplaza por el CSV nacional completo cuando el Excel esté en `data/raw/`; no lo borres si no hay Excel.

---

## 14. Datos de demo (`scripts/seed.ts`)
- Genera **30 focos en el distrito `DISTRITO_SEMILLAS`**, con puntos aleatorios dentro del polígono del distrito y semilla fija. Si el equipo completa `data/seed/lugares.json` con coordenadas reales de parques, mercados o canales, usa esos puntos primero.
- Agrega **6 focos en el norte**: 3 en Piura y 3 en Chiclayo (Lambayeque), para mostrar el mapa nacional.
- Distribución: 40 % alta, 35 % media, 25 % baja; 60 % pendiente, 25 % en intervención, 15 % resuelto. Usa tipos de recipiente variados y algunas confirmaciones de vecinos.
- Usa las fotos de `data/seed/fotos/`, que el equipo coloca. El análisis de las semillas va **precalculado en `data/seed/analisis.json`**, sin llamar a la API.
- Todas las semillas llevan `es_demo = true`. Incluye el script `npm run seed:limpiar`.

---

## 15. Evaluación de la IA (`scripts/evaluar.ts`)
- Recorre `data/eval/labels.csv` (columnas `archivo,es_valida,tipo_recipiente,agua_visible,accion_recomendada`) y llama a `/api/analizar`.
- Calcula estos indicadores:
  - precisión en `es_valida`;
  - precisión en `tipo_recipiente`;
  - precisión en `accion_recomendada`;
  - latencia promedio.
- Escribe el resultado en `data/eval/resultados.md`, con una tabla y la frase lista para el pitch: **"Acertó X de 20"**.
- Respeta los límites de la API: espera 7 segundos entre llamadas.

---

## 16. Fases y criterios de aceptación

**Fase 0 · Base (≈45 min)**
- [ ] Crear el proyecto en `web/` con Tailwind, los tokens de 11.2, las fuentes de 11.3 (Baloo 2 + Atkinson Hyperlegible), la marca, el favicon, el manifiesto PWA y el selector de modo.
- [ ] Crear los 14 pictogramas sticker de criaderos (11.4), porque son la base visual de todo.
- [ ] Estructura de capas de 11.9, `server/config.ts`, clientes de Supabase y Gemini, `GET /api/salud` y `.env.example`.
- ✅ La app corre en local y muestra el layout con el logo.

**Fase 1 · Análisis de fotos (≈1 h 30)**
- [ ] `/reportar` con cámara, compresión, eliminación de EXIF, `POST /api/analizar`, validación zod, reintento, recurso a Gemini y caché.
- [ ] Pantalla de resultado con semáforo preliminar, explicación, acción oficial y mensajes fijos.
- ✅ Una foto de una llanta con agua devuelve `llanta` + `eliminar`. Una foto borrosa se rechaza con su motivo.

**Fase 2 · Reportes, mapa y distritos (≈1 h 30)**
- [ ] Migración SQL, bucket, `POST /api/reportes`, duplicados, prioridad y límite diario.
- [ ] Detección de distrito y encabezado de casos.
- [ ] Mapa ciudadano con marcadores, ficha y "Sigue ahí".
- [ ] Consentimiento de casa A/B: la opción A no guarda nada.
- ✅ Un reporte público aparece en el mapa con su color. Un reporte de casa A no deja rastro en la base de datos.

**Fase 3 · Modo Autoridad (≈1 h 30)**
- [ ] Panel por jurisdicción, filtros, KPI y ficha con desglose de prioridad y fotos firmadas.
- [ ] Cambios de estado con historial y foto del después obligatoria.
- ✅ Marcar un foco como resuelto lo muestra en verde en el mapa ciudadano.

**Fase 4 · Agente de brigada y PDF (≈1 h)**
- [ ] Herramientas deterministas, orquestación con *function calling*, respaldo sin modelo, mapa de rutas y PDF.
- ✅ Con 3 brigadas genera 3 rutas de colores y un PDF descargable.

**Fase 5 · Contenido, semillas y evaluación (≈1 h)**
- [ ] `/info` y `/revision-semanal`.
- [ ] `seed.ts` y `evaluar.ts`.
- [ ] Despliegue en Vercel (Root Directory `web`) y variables cargadas.
- ✅ La URL pública funciona en un celular.

**Pulido final (si sobra tiempo):** animaciones suaves, PWA instalable y vista nacional con mapa de calor en el Modo Autoridad.

---

## 17. Guion de demo (3 minutos)
1. **Problema (30 s):** más de 154 mil casos y 193 fallecidos en el Perú al 10/12/2026.
   - **Ojo:** en San Marcos la ubicación del celular centrará el mapa en Cercado de Lima. Usen el **buscador de distrito** para ir al distrito de las semillas; esto también muestra que el vecino elige dónde está.
2. **Ciudadano (60 s):** se reporta una llanta con agua (rojo, "eliminar"); una foto borrosa es rechazada; un tanque en casa con opción A muestra el mensaje "tu foto no se guardó".
3. **Autoridad (60 s):** panel priorizado con el desglose de la fórmula, el agente genera 3 rutas y el PDF, y un foco resuelto con foto del después aparece en verde en el mapa ciudadano.
4. **Cierre (30 s):** zoom al mapa nacional con focos en el norte, "Acertó X de 20", privacidad y la conexión con la ficha oficial "10 minutos contra el dengue" del Minsa.

---

## 18. Fuera de alcance
Bot de Telegram o WhatsApp · inicio de sesión real con roles · notificaciones push · panel histórico de tendencias · stock de vacunas · cualquier evaluación de síntomas o recomendación de medicamentos.
