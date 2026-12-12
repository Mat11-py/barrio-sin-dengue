# Barrio Sin Dengue
### Plataforma ciudadana con IA para encontrar y eliminar criaderos del zancudo del dengue
**Hackathon DevFest Lima 2026 · GDG Lima · 12 de diciembre · UNMSM**

---

## 1. Problema

El Niño Costero 2026 trajo calor, lluvias y agua estancada, y con ellos un brote de dengue muy grave:

- **154 415 casos** (104 291 confirmados y 50 124 probables), **193 fallecidos por dengue y 43 en investigación** en el Perú, acumulado al 10 de diciembre de 2026 (Sala Situacional Diaria de Dengue, CDC Minsa).
- Frente a 2025, los casos subieron **281 %** (Minsa, citado por EFE, con corte al 22 de noviembre).
- En Lima, **San Juan de Lurigancho tiene 2 077 casos**: es el segundo distrito con más casos, detrás de Puente Piedra (2 170) (CDC Minsa, 10 dic. 2026).
- El zancudo *Aedes aegypti* se cría en **recipientes con agua dentro y alrededor de las viviendas**: llantas, tanques sin tapa, baldes, floreros, canaletas y desechos. Eliminar criaderos es la medida de prevención más efectiva.

**El problema de fondo:** los vecinos ven los criaderos todos los días, pero no tienen un canal simple para reportarlos. Las autoridades (municipalidad y DIRIS) no pueden recorrer todas las calles y no saben por dónde empezar.

---

## 2. Propuesta de valor

Barrio Sin Dengue une tres capacidades:

1. **Lo que ven los vecinos:** fotos de posibles criaderos, tomadas con el celular.
2. **El análisis de la IA:** Gemma 4 identifica el tipo de recipiente, si tiene agua y qué hacer. Además, descarta fotos inútiles.
3. **La acción de la autoridad:** recibe los reportes priorizados y una ruta de trabajo, y la usa para inspeccionar, fumigar o limpiar.

> **Principio rector:** la IA filtra el ruido y ordena la evidencia, pero **la decisión siempre es humana**. La autoridad decide a dónde ir y el vecino actúa en su casa.

---

## 3. Alineación con las bases

| Elemento | Cómo lo cumplimos |
|---|---|
| **Modelos de Google** | **Gemma 4** mediante la API de Gemini, con salida estructurada en JSON, para analizar cada foto. Gemini (Flash) es opcional para los resúmenes del panel de autoridad. |
| **Track: Aplicaciones de IA Multimodal** | Imagen, ubicación y texto se combinan en un solo análisis. |
| **Track: Agentes de IA y Automatización** | El agente de brigada agrupa los focos, genera la ruta del día y elabora el reporte. |
| **Track: IA para Impacto Social** *(si se confirma el dataset)* | Datos abiertos del CDC Perú sobre casos de dengue por distrito. ODS 3 (Salud y bienestar) y ODS 11 (Ciudades sostenibles). |
| **Herramientas de las bases** | Gemma, Gemini API, Google AI Studio, JavaScript, Python y GitHub. |

---

## 4. Alcance: nacional desde el inicio

- **La app está abierta a todo el Perú.** Cualquier vecino de cualquier distrito puede reportar.
- **Al abrir la app**, el mapa se centra en la ubicación del usuario, con su permiso. Si no la comparte, elige su distrito en una lista.
- **Distrito automático:** con las coordenadas de cada reporte, la app identifica el distrito y le asigna sus datos de dengue y su autoridad.
- **Autoridad por jurisdicción:** cada municipalidad o DIRIS ve en su panel solo los focos de su territorio.
- **Distrito de demostración:** los datos de prueba se concentran en un distrito de Lima para contar una historia clara en el pitch: **Puente Piedra** (1.º de Lima en casos e incidencia) o **San Juan de Lurigancho** (2.º en casos y el más poblado del país). Además, se cargan algunos reportes en el norte (Piura y Lambayeque) para mostrar que el mapa es nacional.
- **Navegación de la demo:** un selector en la parte superior alterna entre **Modo Ciudadano** y **Modo Autoridad**. En Modo Autoridad se elige el distrito.

---

## 5. Reglas de negocio y uso responsable de la IA

### 5.1 Filtro anti-ruido
Antes de registrar un reporte, la IA evalúa la foto. Si es borrosa, irrelevante o claramente no muestra un posible criadero, la rechaza y explica el motivo en una frase. Así no se satura a la autoridad.

### 5.2 Dos números separados: lo que ve la IA y la prioridad
**a) Análisis de la IA (por foto).** Gemma 4 devuelve siempre el mismo formato:

```json
{
  "es_valida": true,
  "motivo_rechazo": null,
  "tipo_recipiente": "llanta | tanque | balde | florero | canaleta | inservible | charco | otro",
  "agua_visible": true,
  "tiene_tapa": false,
  "larvas_visibles": "si | no | no_se_puede_determinar",
  "confianza_ia": 0.82,
  "explicacion": "Llanta a la intemperie con agua acumulada; ambiente propicio para el zancudo.",
  "accion_recomendada": "eliminar | tapar | voltear | cepillar_y_lavar | reportar_a_autoridad"
}
```

**b) Prioridad para la autoridad (por foco).** Se calcula con una fórmula simple y visible, no con una caja negra:

| Factor | Peso |
|---|---|
| Confianza del análisis de la IA | 50 % |
| Confirmaciones de vecinos ("Sigue ahí") | 20 % |
| Incidencia de dengue en el distrito | 20 % |
| Antigüedad del reporte | 10 % |

**Semáforo resultante:**
- 🔴 **Alta:** inspección prioritaria.
- 🟡 **Media:** monitoreo o validación adicional.
- 🟢 **Baja:** posible foco menor o evidencia limitada.

El semáforo **nunca** se presenta como una certeza. Siempre muestra por qué salió así.

### 5.3 Transparencia para la autoridad
La IA ordena, pero **no elimina ni oculta** ningún reporte válido. La autoridad ve la lista completa, incluidos los de prioridad baja, y tiene la última palabra.

### 5.4 Privacidad y consentimiento
| Tipo de foco | Qué pasa |
|---|---|
| **Espacio público** (parque, obra, terreno baldío, mercado, llantas en la vía) | Entra al mapa comunitario con un **ícono**, no con la foto. Las caras y placas se difuminan. |
| **"Es en mi casa"** | Nunca entra al mapa público. El vecino elige una de dos opciones: |
| | **Opción A: solo recomendaciones.** Recibe el análisis y los consejos. El reporte no se comparte con nadie. |
| | **Opción B: compartir con la autoridad.** Autoriza expresamente que la municipalidad o la DIRIS vean la foto y la ubicación para una posible inspección. |

El consentimiento informa:
- qué se comparte (foto y ubicación),
- quién lo ve (solo la autoridad),
- para qué se usa (prevención e inspección),
- y que el vecino **puede borrar su reporte cuando quiera**.

Se toma como marco la **Ley 29733 de Protección de Datos Personales**.

> **Nota técnica:** en el nivel gratuito de la API de Gemini, lo que se envía puede usarse para mejorar los modelos de Google. En la demo se usan fotos de prueba. En producción se usaría un plan de pago, que no usa los datos para entrenamiento.

### 5.5 Límite sanitario
La plataforma **no evalúa síntomas, no diagnostica y no receta**. Solo muestra una **tarjeta fija con los signos de alarma oficiales del Minsa** y el establecimiento de salud más cercano. Es información oficial y no un diagnóstico. Busca que nadie consulte tarde.

### 5.6 Calidad de los datos
- **Duplicados:** si dos reportes están a menos de 30 m, con fotos similares y dentro de las mismas 48 horas, se agrupan en un solo foco.
- **Abuso:** hay un límite de reportes por usuario por día. Los reportes rechazados varias veces bajan la reputación del usuario.
- **Cierre verificable:** para marcar un foco como **Resuelto**, la autoridad sube una foto del después.

---

## 6. Modo Ciudadano

**Al abrir la app**
- El mapa se centra en la ubicación del vecino y muestra los focos públicos cercanos con su semáforo y estado: *Reportado*, *En intervención* o *Resuelto*.
- Un encabezado muestra **los casos de dengue de su distrito**, la incidencia y la fecha de corte (fuente: sala del CDC Minsa).
- Una tarjeta fija muestra los signos de alarma oficiales y el establecimiento de salud más cercano.
- Un botón principal: **Reportar posible criadero**.

**Qué hace**
1. Toma o sube una foto.
2. Confirma la ubicación en el mapa. La app detecta el distrito automáticamente.
3. Elige **Espacio público** o **Es en mi casa**. Si elige casa, escoge la opción A o la B.
4. Envía el reporte.

**Qué recibe**
- **Si la foto es rechazada:** el motivo y una invitación a tomar otra.
- **Si la foto es aceptada:**
  - el semáforo y una explicación simple de por qué hay riesgo;
  - una acción concreta: *tapar, voltear, cepillar y lavar, o eliminar*;
  - la confirmación de que su reporte llegó a **la autoridad de su distrito**, si es público o eligió la opción B.

**Interacción comunitaria (núcleo mínimo)**
- En un foco existente, cualquier vecino puede tocar **"Sigue ahí"**. Esto sube su prioridad.

---

## 7. Modo Autoridad (municipalidad o DIRIS)

**Acceso por jurisdicción**
- Cada autoridad ve solo los focos de su distrito (municipalidad) o de los distritos que le corresponden (DIRIS o DIRESA).
- En la demo, un selector de distrito reemplaza al inicio de sesión.

**Qué ve**
- Un panel con la lista y el mapa de focos de su jurisdicción, ordenados por prioridad, con acceso visible a todos los niveles.
- La ficha de cada foco: fotos, análisis de la IA, desglose de la prioridad, confirmaciones de vecinos y ubicación.

**Qué hace (control humano)**
1. Revisa la evidencia y el sustento de la IA.
2. Decide qué despachar según su capacidad operativa.
3. Actualiza el estado: `Pendiente` → `En intervención` → `Resuelto` (con foto del después) o `Descartado`.

**Agente de brigada**
- La autoridad indica cuántas brigadas tiene.
- El agente toma los focos priorizados de su jurisdicción, **los agrupa por cercanía** y genera **la ruta del día** de cada brigada.
- Produce un **reporte en PDF** con los focos, las acciones recomendadas y el resumen del día.
- Cada cambio de estado se refleja en el mapa ciudadano, y así se cierra el ciclo de confianza.

**Vista nacional (opcional para la demo)**
- Un mapa de calor con los focos reportados en todo el país junto a la incidencia de dengue por distrito.

---

## 8. Arquitectura técnica

| Capa | Tecnología |
|---|---|
| Interfaz | Web responsive (Next.js) desplegada en Vercel |
| Mapa | Leaflet + OpenStreetMap, con geolocalización del navegador |
| Detección de distrito | Límites distritales del Perú (GeoJSON con ubigeo) y consulta de punto en polígono |
| Base de datos y fotos | Supabase (Postgres + Storage), con cada reporte vinculado a su ubigeo |
| Análisis de fotos | Gemma 4 vía API de Gemini (Google AI Studio), con esquema JSON fijo |
| Resúmenes y agente | Gemini Flash vía API, con *function calling* para agrupar focos y generar la ruta |
| Datos de casos | Excel por distrito de la sala del CDC, convertido a CSV con fecha de corte |
| Repositorio | GitHub |

**Flujo:** ubicación del vecino → foto → validación y análisis (Gemma 4) → detección del distrito (ubigeo) → cálculo de prioridad con la incidencia de ese distrito → mapa ciudadano y panel de la autoridad de esa jurisdicción → agente de brigada → cambios de estado.

---

## 9. Datos

| Dato | Fuente | Uso |
|---|---|---|
| Casos de dengue por distrito (todo el Perú) | **Sala Situacional Diaria de Dengue del CDC Minsa**: https://app7.dge.gob.pe/maps2/sala_diaria_dengue.html (casos, incidencia por 100 mil y fallecidos por distrito; descargable en Excel; se actualiza de lunes a viernes) | Encabezado del distrito y 20 % de la prioridad |
| Límites distritales con ubigeo | GeoJSON público de distritos del Perú (por elegir) | Detectar el distrito de cada reporte |
| Establecimientos de salud | Registro de establecimientos del Minsa (por confirmar) | Establecimiento más cercano |
| Reportes de demostración | ~30 reportes de prueba en el distrito de demo y algunos en Piura y Lambayeque | Poblar el mapa y el panel |
| Fotos de evaluación | ~20 fotos etiquetadas por el equipo | Medir la precisión de la IA |

---

## 10. Alcance

**Entra al MVP**
1. Reporte con foto, análisis de la IA, semáforo y recomendación (público y casa con consentimiento).
2. Mapa ciudadano con estados.
3. Panel de autoridad con estados y cierre con foto.
4. Botón "Sigue ahí".
5. Encabezado de casos del distrito (detectado automáticamente) y tarjeta de signos de alarma.
7. Alcance nacional: geolocalización, detección de distrito y panel por jurisdicción.
6. Agente de brigada (ruta del día y PDF).

**Fase 2 (fuera del MVP)**
- Bot de Telegram como canal adicional para reportar.
- Más interacciones tipo Waze ("Ya se limpió", fotos adicionales de otros vecinos).
- Información de campañas de vacunación (SJL ya tiene vacunación para personas de 10 a 20 años).
- Panel histórico de casos y tendencias.

---

## 11. Guion de demo (3 minutos)

1. **Problema (30 s):** cifras nacionales del brote y el distrito de demo.
2. **Ciudadano (60 s):** la app se abre centrada en el distrito y muestra sus casos. Se reporta una llanta con agua (semáforo rojo y acción "eliminar"). Luego, una foto borrosa es rechazada. Por último, un tanque en casa con la opción A muestra solo recomendaciones.
3. **Autoridad (60 s):** se elige la municipalidad del distrito. Panel priorizado con desglose de la fórmula, agente de brigada que genera la ruta del día, y un foco resuelto con foto del después, que cambia en el mapa ciudadano.
4. **Cierre (30 s):** zoom al mapa nacional con reportes en el norte, precisión medida ("acertó X de 20 fotos") y privacidad.

---

## 12. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| La IA se equivoca | Confianza visible, decisión humana y medición de precisión con fotos etiquetadas |
| Fotos de terceros (caras, placas, fachadas) | Ícono en el mapa público, difuminado y consentimiento para la casa |
| Reportes falsos o repetidos | Agrupación de duplicados, límite diario y reputación |
| Límites del nivel gratuito de la API | Datos de demo precargados y no saturar la API antes de presentar |
| Datos de casos desactualizados | Mostrar siempre la fecha de corte |

---

## 13. Pendientes antes del sábado

- [ ] Descargar el Excel **por distrito** de la Sala Situacional Diaria del CDC el viernes 11, convertirlo a CSV y cargarlo con su fecha de corte.
- [ ] Decidir si se postula al track de **IA para Impacto Social** (opcional: solo si se usa un dataset del portal de datos abiertos).
- [ ] Crear la clave de API en Google AI Studio y probar Gemma 4 con 5 fotos.
- [ ] Reunir y etiquetar ~20 fotos de prueba.
- [ ] Elegir el distrito de demostración (Puente Piedra o SJL).
- [ ] Conseguir el GeoJSON de distritos del Perú con ubigeo.
- [ ] Preguntar a gdglima@gmail.com los criterios de evaluación, el horario y si se puede llevar código avanzado.
- [ ] Enviar el correo de inscripción.

---

## 14. Texto para el correo de inscripción (gdglima@gmail.com)

> **Proyecto:** Barrio Sin Dengue
>
> **Tracks:** Aplicaciones de IA Multimodal · Agentes de IA y Automatización · IA para Impacto Social (ODS 3 y 11)
>
> **Problema:** El Niño 2026 disparó el dengue en el Perú (más de 154 mil casos y 193 fallecidos al 10 de diciembre, según el CDC Minsa). Los vecinos ven criaderos todos los días, pero no tienen un canal para reportarlos, y las autoridades no saben por dónde empezar.
>
> **Solución:** plataforma web donde los vecinos fotografían posibles criaderos. Gemma 4 analiza cada foto, descarta las inútiles y recomienda qué hacer. La municipalidad o la DIRIS recibe los focos priorizados y un agente genera la ruta diaria de las brigadas. La decisión final siempre es humana, y las fotos de viviendas solo se comparten con el consentimiento del vecino. Alcance nacional, con demostración en un distrito de Lima.
>
> **Tecnologías:** Gemma 4 y Gemini (API de Gemini / Google AI Studio), JavaScript (Next.js), Supabase, Leaflet, GitHub y datos abiertos del CDC Perú.

---

### Fuentes
- Casos y muertes por dengue 2026: Minsa, citado por EFE / El Debate (8 dic. 2026).
- Casos nacionales y por distrito: Sala Situacional Diaria de Dengue, CDC Minsa (corte 10 dic. 2026, 08:00).
- Vacunación en SJL: Minsa (gob.pe) y Panamericana (1 dic. 2026).
- Uso de datos en el nivel gratuito de la API de Gemini: FavTray, "Gemini API Pricing" (nov. 2026).
