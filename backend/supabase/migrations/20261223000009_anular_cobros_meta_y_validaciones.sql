-- Anular cobros, no cobrar a quien está al día, meta mensual editable y clases sin repetir.

-- Cómo estaba el socio antes del cobro, para poder deshacerlo; y quién lo anuló.
alter table public.pagos
  add column antes jsonb,
  add column anulado_en timestamptz,
  add column anulado_por uuid references public.perfiles (id),
  add column anulado_nombre text;

-- Cobra y, si hace falta, cambia el plan, todo junto. Solo a quien está vencido o por vencer
-- (7 días o menos); con un pase Diario vigente se puede pasar a un plan mensual.
drop function public.cobrar(integer, text);
create function public.cobrar(p_numero integer, p_medio text, p_plan text default null) returns public.socios
  language plpgsql security definer set search_path = ''
as $$
declare
  s public.socios;
  v_plan text;
  v_hoy date := privado.hoy();
  v_pase timestamptz := (privado.hoy() + 1 + time '23:59:59') at time zone 'America/Argentina/Buenos_Aires';
begin
  if coalesce(privado.mi_rol(), '') not in ('dueno', 'recepcion') then
    raise exception 'No tienes permiso para cobrar' using errcode = '42501';
  end if;

  select * into s from public.socios where numero = p_numero and baja is null for update;
  if not found then
    raise exception 'No hay un socio activo con ese número';
  end if;
  v_plan := coalesce(p_plan, s.plan);

  if (s.plan = 'Diario' and v_plan = 'Diario' and coalesce(s.pase_hasta > now(), s.vencimiento >= v_hoy))
     or (s.plan <> 'Diario' and s.vencimiento > v_hoy + 7) then
    raise exception 'El socio está al día' using errcode = 'P0001';
  end if;

  insert into public.pagos (socio_numero, monto, medio, registrado_por, antes)
  select p_numero, precio, p_medio, auth.uid(),
         jsonb_build_object('plan', s.plan, 'vencimiento', s.vencimiento, 'ultimo_pago', s.ultimo_pago, 'pase_hasta', s.pase_hasta)
  from public.planes where nombre = v_plan;
  if not found then
    raise exception 'No existe ese plan';
  end if;

  update public.socios
  set plan = v_plan,
      ultimo_pago = v_hoy,
      pase_hasta = case when v_plan = 'Diario' then v_pase end,
      vencimiento = case
        when v_plan = 'Diario' then v_hoy + 1
        -- Viniendo de un pase, el mes empieza hoy y no cuando terminaba el pase.
        when s.pase_hasta is not null then (v_hoy + interval '1 month')::date
        else (greatest(s.vencimiento, v_hoy) + interval '1 month')::date
      end
  where numero = p_numero
  returning * into s;

  return s;
end
$$;
revoke execute on function public.cobrar(integer, text, text) from public, anon;
grant execute on function public.cobrar(integer, text, text) to authenticated, service_role;

-- Solo se anula el último cobro vigente de cada socio; recepción, solo los del día.
create function public.anular_pago(p_id uuid) returns void
  language plpgsql security definer set search_path = ''
as $$
declare
  v_rol text := coalesce(privado.mi_rol(), '');
  p public.pagos;
begin
  if v_rol not in ('dueno', 'recepcion') then
    raise exception 'No tienes permiso para anular' using errcode = '42501';
  end if;

  select * into p from public.pagos where id = p_id and anulado_en is null;
  if not found or (v_rol <> 'dueno' and p.fecha <> privado.hoy()) then
    raise exception 'No se puede anular ese cobro';
  end if;
  -- Bloquea al socio, para que no entre otro cobro mientras tanto.
  perform 1 from public.socios where numero = p.socio_numero for update;
  if exists (
    select 1 from public.pagos
    where socio_numero = p.socio_numero and anulado_en is null and (fecha, hora) > (p.fecha, p.hora)
  ) then
    raise exception 'Primero hay que anular el cobro más reciente';
  end if;

  update public.pagos
  set anulado_en = now(),
      anulado_por = auth.uid(),
      anulado_nombre = (select nombre from public.perfiles where id = auth.uid())
  where id = p_id and anulado_en is null;
  if not found then
    raise exception 'No se puede anular ese cobro';
  end if;

  if p.antes is not null then
    update public.socios
    set plan = p.antes ->> 'plan',
        vencimiento = (p.antes ->> 'vencimiento')::date,
        ultimo_pago = (p.antes ->> 'ultimo_pago')::date,
        pase_hasta = (p.antes ->> 'pase_hasta')::timestamptz
    where numero = p.socio_numero;
  else
    -- Cobros anteriores a esta migración: se descuenta el período pagado.
    update public.socios
    set vencimiento = case when plan = 'Diario' then privado.hoy() - 1 else (vencimiento - interval '1 month')::date end,
        ultimo_pago = (select max(fecha) from public.pagos where socio_numero = p.socio_numero and anulado_en is null),
        pase_hasta = null
    where numero = p.socio_numero;
  end if;
end
$$;
revoke execute on function public.anular_pago(uuid) from public, anon;
grant execute on function public.anular_pago(uuid) to authenticated, service_role;

-- Ajustes del gimnasio: una sola fila.
create table public.ajustes (
  unico boolean primary key default true check (unico),
  meta integer check (meta > 0),
  mostrar_meta boolean not null default false
);
insert into public.ajustes default values;
alter table public.ajustes enable row level security;
revoke all on public.ajustes from anon, authenticated;
grant select on public.ajustes to authenticated;
grant update (meta, mostrar_meta) on public.ajustes to authenticated;
grant all on public.ajustes to service_role;
create policy ver on public.ajustes for select to authenticated
  using ((select privado.mi_rol()) = 'dueno');
create policy editar on public.ajustes for update to authenticated
  using ((select privado.mi_rol()) = 'dueno') with check ((select privado.mi_rol()) = 'dueno');

create unique index clases_sin_repetir on public.clases (dia, hora, lower(btrim(nombre)), lower(btrim(profesor)))
  where baja is null;

-- En el autoservicio, a quien debe pero ya había ingresado no se le dice que no quedó registrado.
create or replace function public.registrar_ingreso_por_dni(p_dni text) returns jsonb
  language plpgsql security definer set search_path = ''
as $$
declare
  s public.socios;
  v_hoy date := privado.hoy();
  v_aviso text;
begin
  if coalesce(privado.mi_rol(), '') not in ('dueno', 'recepcion') then
    raise exception 'No tienes permiso para registrar ingresos' using errcode = '42501';
  end if;
  select * into s from public.socios where dni = p_dni and baja is null;
  if not found then return null; end if;

  if s.plan = 'Diario' then
    if coalesce(s.pase_hasta <= now(), s.vencimiento < v_hoy) then v_aviso := 'sin-pase'; end if;
  elsif s.vencimiento < v_hoy then
    v_aviso := 'vencida';
  end if;

  if v_aviso is not null then
    return jsonb_build_object('nombre', split_part(btrim(s.nombre), ' ', 1), 'nuevo', false,
      'registrado', exists (select 1 from public.ingresos where socio_numero = s.numero and fecha = v_hoy),
      'aviso', v_aviso);
  end if;

  return privado.anotar_ingreso(s) || jsonb_build_object('registrado', true);
end
$$;
