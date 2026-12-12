# Datos de demostración

- `fotos/`: entre 15 y 20 fotos reales de posibles criaderos (llantas, tanques, baldes, floreros, bebederos, canaletas). Nómbralas `semilla_01.jpg`, `semilla_02.jpg`, etc. Evita caras y placas.
- `lugares.json` (opcional): puntos reales del distrito de demo, como parques, mercados, canales o lozas deportivas. `scripts/seed.ts` los usa primero.
- `analisis.json`: análisis precalculado de cada foto de semilla, para no gastar cuota de la API. Lo genera `seed.ts` la primera vez con una sola corrida, o se escribe a mano.

Todos los registros de semilla llevan `es_demo = true`. Se borran con `npm run seed:limpiar`.
