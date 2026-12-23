-- Tablas del gimnasio. Los permisos están en 20261223000003_seguridad.sql.

create schema if not exists privado;

-- La "fecha de hoy" es la del gimnasio, no la del servidor (que usa UTC).
create function privado.ahora() returns timestamp
  language sql stable set search_path = ''
  return now() at time zone 'America/Argentina/Buenos_Aires';

create function privado.hoy() returns date
  language sql stable set search_path = ''
  return privado.ahora()::date;

create function privado.hora() returns time
  language sql stable set search_path = ''
  return date_trunc('minute', privado.ahora())::time;

-- Personal con inicio de sesión. Los socios no tienen cuenta.
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete restrict,
  dni text not null unique check (dni ~ '^[0-9]{6,9}$'),
  nombre text not null check (btrim(nombre) <> ''),
  rol text not null check (rol in ('dueno', 'recepcion', 'profesor')),
  activo boolean not null default true
);

create table public.planes (
  nombre text primary key,
  precio integer not null check (precio > 0)
);

-- No son datos de ejemplo: son los planes del gimnasio.
insert into public.planes (nombre, precio) values ('Diario', 10000), ('3 días', 30000), ('6 días', 50000);

create table public.socios (
  numero integer primary key check (numero > 0),
  -- Puede faltar (por ejemplo, al importar un Excel), pero sin DNI no se puede usar el autoservicio.
  dni text unique check (dni ~ '^[0-9]{6,9}$'),
  nombre text not null check (btrim(nombre) <> ''),
  telefono text not null default '',
  plan text not null references public.planes (nombre),
  vencimiento date not null,
  ultimo_pago date,
  alta date default privado.hoy(),
  baja date
);

create table public.pagos (
  id uuid primary key default gen_random_uuid(),
  socio_numero integer not null references public.socios (numero),
  fecha date not null default privado.hoy(),
  hora time not null default privado.hora(),
  monto integer not null check (monto > 0),
  medio text not null check (medio in ('Efectivo', 'Transferencia', 'Tarjeta')),
  registrado_por uuid not null references public.perfiles (id)
);
create index on public.pagos (fecha);
create index on public.pagos (socio_numero);

create table public.movimientos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('ingreso', 'egreso')),
  concepto text not null check (btrim(concepto) <> ''),
  categoria text not null,
  monto integer not null check (monto > 0),
  medio text not null check (medio in ('Efectivo', 'Transferencia', 'Tarjeta')),
  fecha date not null default privado.hoy(),
  hora time not null default privado.hora(),
  registrado_por uuid not null default auth.uid() references public.perfiles (id)
);
create index on public.movimientos (fecha);

-- Un cierre de caja por día.
create table public.cierres (
  fecha date primary key default privado.hoy(),
  cambio_inicial integer not null check (cambio_inicial >= 0),
  contado integer not null check (contado >= 0),
  esperado integer not null
);

create table public.ingresos (
  socio_numero integer not null references public.socios (numero),
  fecha date not null default privado.hoy(),
  momento timestamptz not null default now(),
  primary key (socio_numero, fecha)
);
create index on public.ingresos (fecha);

create table public.clases (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (btrim(nombre) <> ''),
  profesor_id uuid not null references public.perfiles (id),
  -- 0 = lunes … 5 = sábado
  dia smallint not null check (dia between 0 and 5),
  hora time not null,
  -- El sábado se abre de 13 a 22.
  check (dia <> 5 or hora between '13:00' and '22:00')
);

create table public.inscripciones (
  clase_id uuid not null references public.clases (id),
  socio_numero integer not null references public.socios (numero),
  fecha date not null,
  primary key (clase_id, socio_numero, fecha)
);

create table public.presentes (
  clase_id uuid not null references public.clases (id),
  socio_numero integer not null references public.socios (numero),
  fecha date not null,
  primary key (clase_id, socio_numero, fecha)
);

create table public.rutina_ejercicios (
  id uuid primary key default gen_random_uuid(),
  socio_numero integer not null references public.socios (numero),
  dia smallint not null check (dia between 0 and 5),
  nombre text not null check (btrim(nombre) <> ''),
  grupo text not null check (grupo in ('Pecho', 'Espalda', 'Hombros', 'Brazos', 'Abdomen', 'Glúteos', 'Piernas')),
  series smallint not null check (series > 0),
  repeticiones smallint not null check (repeticiones > 0),
  -- En kg; 0 = sin peso.
  peso numeric(5, 1) not null default 0 check (peso >= 0),
  creado timestamptz not null default now()
);
create index on public.rutina_ejercicios (socio_numero, dia);
