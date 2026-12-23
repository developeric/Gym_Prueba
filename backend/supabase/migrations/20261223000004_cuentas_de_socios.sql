-- Los socios tienen cuenta (la crean recepción o el dueño) para ver desde su casa solo lo suyo.

alter table public.socios add column cuenta uuid unique references auth.users (id) on delete set null;

-- La cuenta se vincula solo desde el servidor: el personal no puede escribir esa columna.
revoke insert on public.socios from authenticated;
grant insert (numero, dni, nombre, telefono, plan, vencimiento, ultimo_pago, alta, baja) on public.socios to authenticated;

-- Número de socio de quien está conectado; null si no es un socio activo.
create function privado.mi_socio() returns integer
  language sql stable security definer set search_path = ''
  return (select numero from public.socios where cuenta = auth.uid() and baja is null);

revoke execute on function privado.mi_socio() from public, anon;
grant execute on function privado.mi_socio() to authenticated, service_role;

create policy ver_lo_propio on public.socios for select to authenticated
  using (numero = (select privado.mi_socio()));
create policy ver_lo_propio on public.pagos for select to authenticated
  using (socio_numero = (select privado.mi_socio()));
create policy ver_lo_propio on public.ingresos for select to authenticated
  using (socio_numero = (select privado.mi_socio()));
create policy ver_lo_propio on public.rutina_ejercicios for select to authenticated
  using (socio_numero = (select privado.mi_socio()));
create policy ver_lo_propio on public.presentes for select to authenticated
  using (socio_numero = (select privado.mi_socio()));
create policy ver_lo_propio on public.inscripciones for select to authenticated
  using (socio_numero = (select privado.mi_socio()));

create policy ver_como_socio on public.planes for select to authenticated
  using ((select privado.mi_socio()) is not null);
create policy ver_como_socio on public.clases for select to authenticated
  using ((select privado.mi_socio()) is not null);

-- Se anota solo a sí mismo, en los próximos 7 días y en el día que corresponde a la clase.
create policy anotarse on public.inscripciones for insert to authenticated
  with check (
    socio_numero = (select privado.mi_socio())
    and fecha between (select privado.hoy()) and (select privado.hoy()) + 6
    and exists (select 1 from public.clases c where c.id = clase_id and c.dia = extract(isodow from fecha) - 1)
  );
create policy borrarse on public.inscripciones for delete to authenticated
  using (socio_numero = (select privado.mi_socio()) and fecha >= (select privado.hoy()));

-- El socio también ve quién da cada clase.
create or replace function public.lista_de_profesores() returns table (id uuid, nombre text, activo boolean)
  language sql stable security definer set search_path = ''
as $$
  select p.id, p.nombre, p.activo from public.perfiles p
  where (privado.mi_rol() is not null or privado.mi_socio() is not null) and p.rol = 'profesor'
  order by p.nombre
$$;
