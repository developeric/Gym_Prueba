-- Operaciones que la app no puede hacer escribiendo las tablas directamente.

-- Rol de quien está conectado; null si no es personal activo.
create function privado.mi_rol() returns text
  language sql stable security definer set search_path = ''
  return (select rol from public.perfiles where id = auth.uid() and activo);

-- Número de socio correlativo cuando no viene dado (la importación de Excel sí lo trae).
create function privado.numerar_socio() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  if new.numero is null then
    -- Evita que dos altas simultáneas tomen el mismo número.
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('public.socios.numero'));
    select coalesce(max(numero), 0) + 1 into new.numero from public.socios;
  end if;
  return new;
end
$$;

create trigger numerar_socio before insert on public.socios
  for each row execute function privado.numerar_socio();

-- Cobra el plan del socio: anota el pago y corre el vencimiento, todo junto.
-- El pase Diario vale hoy; la cuota suma un mes desde hoy, o desde el vencimiento si todavía no llegó.
create function public.cobrar(p_numero integer, p_medio text) returns public.socios
  language plpgsql security definer set search_path = ''
as $$
declare
  s public.socios;
  v_hoy date := privado.hoy();
begin
  if coalesce(privado.mi_rol(), '') not in ('dueno', 'recepcion') then
    raise exception 'No tienes permiso para cobrar' using errcode = '42501';
  end if;

  select * into s from public.socios where numero = p_numero and baja is null for update;
  if not found then
    raise exception 'No hay un socio activo con ese número';
  end if;

  insert into public.pagos (socio_numero, monto, medio, registrado_por)
  select p_numero, precio, p_medio, auth.uid() from public.planes where nombre = s.plan;

  update public.socios
  set ultimo_pago = v_hoy,
      vencimiento = case
        when s.plan = 'Diario' then v_hoy
        else (greatest(s.vencimiento, v_hoy) + interval '1 month')::date
      end
  where numero = p_numero
  returning * into s;

  return s;
end
$$;

-- Anota el ingreso de un socio y devuelve solo lo que puede verse en una pantalla pública.
create function privado.anotar_ingreso(s public.socios) returns jsonb
  language plpgsql security definer set search_path = ''
as $$
declare
  v_hoy date := privado.hoy();
  v_lunes date := date_trunc('week', privado.hoy())::date;
  v_nuevo boolean;
  v_aviso text;
begin
  insert into public.ingresos (socio_numero) values (s.numero) on conflict do nothing;
  v_nuevo := found;

  if s.vencimiento < v_hoy then
    v_aviso := case when s.plan = 'Diario' then 'sin-pase' else 'vencida' end;
  elsif s.plan = '3 días'
    and (select count(*) from public.ingresos
         where socio_numero = s.numero and fecha >= v_lunes and fecha < v_hoy) >= 3 then
    v_aviso := 'sin-dias';
  end if;

  return jsonb_build_object('nombre', split_part(btrim(s.nombre), ' ', 1), 'nuevo', v_nuevo, 'aviso', v_aviso);
end
$$;

-- Autoservicio: por DNI. Devuelve null si no hay un socio activo con ese DNI.
create function public.registrar_ingreso_por_dni(p_dni text) returns jsonb
  language plpgsql security definer set search_path = ''
as $$
declare
  s public.socios;
begin
  if coalesce(privado.mi_rol(), '') not in ('dueno', 'recepcion') then
    raise exception 'No tienes permiso para registrar ingresos' using errcode = '42501';
  end if;
  select * into s from public.socios where dni = p_dni and baja is null;
  if not found then return null; end if;
  return privado.anotar_ingreso(s);
end
$$;

-- Recepción: eligiendo al socio de la lista.
create function public.registrar_ingreso(p_numero integer) returns jsonb
  language plpgsql security definer set search_path = ''
as $$
declare
  s public.socios;
begin
  if coalesce(privado.mi_rol(), '') not in ('dueno', 'recepcion') then
    raise exception 'No tienes permiso para registrar ingresos' using errcode = '42501';
  end if;
  select * into s from public.socios where numero = p_numero and baja is null;
  if not found then return null; end if;
  return privado.anotar_ingreso(s);
end
$$;

-- El profesor necesita los nombres, pero no el DNI, el teléfono ni los pagos.
create function public.lista_de_socios() returns table (numero integer, nombre text, activo boolean)
  language sql stable security definer set search_path = ''
as $$
  select s.numero, s.nombre, s.baja is null from public.socios s
  where privado.mi_rol() is not null
  order by s.numero
$$;

create function public.lista_de_profesores() returns table (id uuid, nombre text, activo boolean)
  language sql stable security definer set search_path = ''
as $$
  select p.id, p.nombre, p.activo from public.perfiles p
  where privado.mi_rol() is not null and p.rol = 'profesor'
  order by p.nombre
$$;
