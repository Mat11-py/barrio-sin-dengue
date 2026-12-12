/** Textos oficiales del Minsa. Fuente: docs/procedimientos_minsa_dengue.md — no inventar. */

export const SIGNOS_ALARMA = {
  titulo:
    "Si tienes o tuviste fiebre, acude de inmediato al establecimiento de salud más cercano si aparece UNA de estas señales, aunque la fiebre haya bajado:",
  senales: [
    "Dolor abdominal intenso y continuo.",
    "Vómitos persistentes (3 o más en 6 horas).",
    "Sangrado de encías, nariz o mucosas, sangre en la orina o moretones en la piel.",
    "Somnolencia, decaimiento extremo o irritabilidad.",
    "Hinchazón o acumulación de líquidos.",
    "Dificultad para respirar.",
  ],
  no_automedicarse:
    "No te automediques. Evita aspirina, ibuprofeno, naproxeno, diclofenaco, corticoides e ivermectina: aumentan el riesgo de sangrado.",
  enlace: {
    texto: "Más información oficial",
    url: "https://www.gob.pe/41804-que-es-el-dengue-sintomas-y-signos",
  },
} as const;

export const CRIADEROS_FRECUENTES = [
  "Tanques y cisternas sin tapa",
  "Baldes, bidones y cilindros",
  "Lavatorios",
  "Bebederos de animales",
  "Floreros (en casa y en cementerios)",
  "Plantas acuáticas y bambú",
  "Platos de macetas",
  "Llantas",
  "Botellas, latas y envases en desuso",
  "Canaletas y techos con agua",
  "Piscinas armables sin mantenimiento",
  "Cáscaras de coco o de frutas grandes",
  "Cercos con pedazos de botellas",
] as const;

export const ACCIONES_TEXTO = {
  escobillar_lavar_y_tapar:
    "Vacíalo, escobilla bien las paredes por dentro, lávalo y tápalo herméticamente.",
  tapar: "Tápalo herméticamente para que el zancudo no ponga huevos.",
  voltear: "Ponlo boca abajo para que no acumule agua de lluvia.",
  eliminar: "Elimínalo: si no lo usas, sácalo de la casa y deséchalo.",
  cambiar_por_arena_humeda: "Cambia el agua del florero por arena húmeda.",
  cambiar_agua_diario:
    "Cambia el agua todos los días y frota las paredes del recipiente.",
  reportar_a_autoridad:
    "No es algo que puedas resolver solo: tu reporte llegó a la autoridad de tu distrito.",
} as const;

export const MENSAJE_VACIAR_NO_BASTA =
  "Vaciar no basta: hay que escobillar las paredes, porque los huevos se quedan pegados.";

export const NOTA_LARVICIDA =
  "El larvicida que aplica el personal de salud no reemplaza el lavado, el escobillado ni el tapado.";

export const CONSENTIMIENTO_CASA = {
  version: "v1",
  titulo: "¿Qué quieres hacer con esta foto de tu vivienda?",
  opcion_a: {
    codigo: "A" as const,
    titulo: "Solo quiero recomendaciones.",
    texto:
      "La IA analiza tu foto, te dice qué hacer y la foto no se guarda.",
  },
  opcion_b: {
    codigo: "B" as const,
    titulo: "Quiero compartirla con la autoridad.",
    texto:
      "Autorizo que la municipalidad y la autoridad de salud de mi distrito vean esta foto y su ubicación para una posible inspección. No aparecerá en el mapa público. Puedo pedir que se borre cuando quiera.",
  },
  pie: "Tratamos tus datos según la Ley N.° 29733 de Protección de Datos Personales. En esta demo, el análisis usa la API de Google Gemini.",
} as const;

export const FUMIGACION = {
  antes: [
    "Cubre platos y alimentos.",
    "Guarda ropa y sábanas.",
    "Cierra el gas y desenchufa los artefactos.",
    "Saca a las mascotas.",
    "Cierra puertas y ventanas.",
  ],
  durante: ["Toda la familia sale de la casa por 1 hora."],
  despues: [
    "Abre puertas y ventanas.",
    "Espera media hora más antes de entrar.",
    "Limpia las superficies y lava la vajilla.",
  ],
} as const;

export const VACUNACION = {
  texto:
    "Vacuna gratuita (Qdenga) para personas de 6 a 20 años que viven en zonas priorizadas, según la dirección de su DNI. Son 2 dosis con 3 meses de intervalo. No pueden vacunarse gestantes ni personas con defensas bajas.",
  enlace: {
    texto: "Más sobre la vacunación",
    url: "https://www.gob.pe/77607-que-es-el-dengue-vacunacion-contra-el-dengue-en-regiones-priorizadas",
  },
} as const;

export const CANALES_OFICIALES = [
  {
    etiqueta: "Línea 113, opción 1",
    detalle: "24 horas",
  },
  {
    etiqueta: "WhatsApp o Telegram",
    detalle: "952 842 623 o 955 557 000",
  },
  {
    etiqueta: "Correo",
    detalle: "infosalud@minsa.gob.pe",
  },
] as const;
