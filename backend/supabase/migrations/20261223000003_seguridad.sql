-- Quién puede ver y cambiar cada cosa.
-- Primero se quita todo y después se da solo lo necesario: los permisos (grant) dicen qué operación
-- existe, y Row Level Security dice sobre qué filas y para qué rol.

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema privado from public, anon, authenticated;

grant usage on schema privado to authenticated, service_role;
grant execute on function privado.ahora(), privado.hoy(), privado.hora(), privado.mi_rol() to authenticated;
grant execute on all functions in schema privado to service_role;

grant execute on function
  public.cobrar(integer, text),
  public.registrar_ingreso_por_dni(text),
  public.registrar_ingreso(integer),
  public.lista_de_socios(),
  public.lista_de_profesores()
  to authenticated;

-- service_role solo se usa en el servidor (nunca en el frontend).
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter table public.perfiles enable row level security;
alter table public.planes enable row level security;
alter table public.socios enable row level security;
alter table public.pagos enable row level security;
alter table public.movimientos enable row level security;
alter table public.cierres enable row level security;
alter table public.ingresos enable row level security;
alter table public.clases enable row level security;
alter table public.inscripciones enable row level security;
alter table public.presentes enable row level security;
alter table public.rutina_ejercicios enable row level security;

-- Perfiles: cada uno ve el suyo y el dueño ve todos. Las cuentas se crean desde el servidor.
grant select on public.perfiles to authenticated;
grant update (dni, nombre, rol, activo) on public.perfiles to authenticated;

create policy ver on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or (select privado.mi_rol()) = 'dueno');
create policy editar on public.perfiles for update to authenticated
  using ((select privado.mi_rol()) = 'dueno')
  -- El dueño no puede desactivarse ni quitarse el rol a sí mismo.
  with check ((select privado.mi_rol()) = 'dueno' and (id <> (select auth.uid()) or (rol = 'dueno' and activo)));

-- Planes: los lee todo el personal; los precios los cambia el dueño.
grant select on public.planes to authenticated;
grant update (precio) on public.planes to authenticated;

create policy ver on public.planes for select to authenticated using ((select privado.mi_rol()) is not null);
create policy editar on public.planes for update to authenticated
  using ((select privado.mi_rol()) = 'dueno') with check ((select privado.mi_rol()) = 'dueno');

-- Socios: dueño y recepción. No se borran: se dan de baja.
grant select, insert on public.socios to authenticated;
grant update (dni, nombre, telefono, plan, vencimiento, ultimo_pago, alta, baja) on public.socios to authenticated;

create policy gestionar on public.socios for all to authenticated
  using ((select privado.mi_rol()) in ('dueno', 'recepcion'))
  with check ((select privado.mi_rol()) in ('dueno', 'recepcion'));

-- Pagos: solo se crean con cobrar(); no se editan ni se borran.
grant select on public.pagos to authenticated;

create policy ver on public.pagos for select to authenticated
  using ((select privado.mi_rol()) in ('dueno', 'recepcion'));

-- Movimientos de caja: el dueño ve todo; recepción, solo los del día.
grant select, insert, delete on public.movimientos to authenticated;

create policy ver on public.movimientos for select to authenticated
  using (
    (select privado.mi_rol()) = 'dueno'
    or ((select privado.mi_rol()) = 'recepcion' and fecha = (select privado.hoy()))
  );
create policy agregar on public.movimientos for insert to authenticated
  with check (
    registrado_por = (select auth.uid())
    and (
      (select privado.mi_rol()) = 'dueno'
      or ((select privado.mi_rol()) = 'recepcion' and fecha = (select privado.hoy()))
    )
  );
create policy quitar on public.movimientos for delete to authenticated
  using (
    (select privado.mi_rol()) = 'dueno'
    or ((select privado.mi_rol()) = 'recepcion' and fecha = (select privado.hoy()))
  );

-- Cierres: recepción ve los anteriores, pero solo puede guardar el de hoy.
grant select, insert on public.cierres to authenticated;
grant update (cambio_inicial, contado, esperado) on public.cierres to authenticated;

create policy ver on public.cierres for select to authenticated
  using ((select privado.mi_rol()) in ('dueno', 'recepcion'));
create policy agregar on public.cierres for insert to authenticated
  with check ((select privado.mi_rol()) in ('dueno', 'recepcion') and fecha = (select privado.hoy()));
create policy editar on public.cierres for update to authenticated
  using ((select privado.mi_rol()) in ('dueno', 'recepcion') and fecha = (select privado.hoy()))
  with check ((select privado.mi_rol()) in ('dueno', 'recepcion') and fecha = (select privado.hoy()));

-- Ingresos al gimnasio: solo se crean con las funciones registrar_ingreso.
grant select on public.ingresos to authenticated;

create policy ver on public.ingresos for select to authenticated
  using ((select privado.mi_rol()) in ('dueno', 'recepcion'));

-- Clases: las ve todo el personal; las crea el dueño o el profesor (solo las propias). No se quitan.
grant select, insert on public.clases to authenticated;
grant update (nombre, profesor_id, dia, hora) on public.clases to authenticated;

create policy ver on public.clases for select to authenticated using ((select privado.mi_rol()) is not null);
create policy agregar on public.clases for insert to authenticated
  with check (
    (select privado.mi_rol()) = 'dueno'
    or ((select privado.mi_rol()) = 'profesor' and profesor_id = (select auth.uid()))
  );
create policy editar on public.clases for update to authenticated
  using ((select privado.mi_rol()) = 'dueno') with check ((select privado.mi_rol()) = 'dueno');

-- Anotados en una clase: los gestionan dueño y recepción.
grant select, insert, delete on public.inscripciones to authenticated;

create policy ver on public.inscripciones for select to authenticated using ((select privado.mi_rol()) is not null);
create policy agregar on public.inscripciones for insert to authenticated
  with check ((select privado.mi_rol()) in ('dueno', 'recepcion'));
create policy quitar on public.inscripciones for delete to authenticated
  using ((select privado.mi_rol()) in ('dueno', 'recepcion'));

-- Presentes: los tilda el profesor en sus clases, o el dueño.
grant select, insert, delete on public.presentes to authenticated;

create policy ver on public.presentes for select to authenticated using ((select privado.mi_rol()) is not null);
create policy agregar on public.presentes for insert to authenticated
  with check (
    (select privado.mi_rol()) = 'dueno'
    or (
      (select privado.mi_rol()) = 'profesor'
      and exists (select 1 from public.clases c where c.id = clase_id and c.profesor_id = (select auth.uid()))
    )
  );
create policy quitar on public.presentes for delete to authenticated
  using (
    (select privado.mi_rol()) = 'dueno'
    or (
      (select privado.mi_rol()) = 'profesor'
      and exists (select 1 from public.clases c where c.id = clase_id and c.profesor_id = (select auth.uid()))
    )
  );

-- Rutinas: las ve todo el personal; las arman el dueño y los profesores.
grant select, insert, delete on public.rutina_ejercicios to authenticated;
grant update (nombre, grupo, series, repeticiones, peso) on public.rutina_ejercicios to authenticated;

create policy ver on public.rutina_ejercicios for select to authenticated using ((select privado.mi_rol()) is not null);
create policy gestionar on public.rutina_ejercicios for all to authenticated
  using ((select privado.mi_rol()) in ('dueno', 'profesor'))
  with check ((select privado.mi_rol()) in ('dueno', 'profesor'));
