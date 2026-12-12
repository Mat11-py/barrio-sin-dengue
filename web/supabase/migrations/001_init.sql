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

create table cache_analisis (
  foto_hash text primary key,
  analisis jsonb not null,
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
alter table cache_analisis enable row level security;
