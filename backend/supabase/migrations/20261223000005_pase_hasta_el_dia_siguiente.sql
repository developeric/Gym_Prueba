-- El pase Diario vale desde que se paga hasta las 23:59 del día siguiente.

alter table public.socios add column pase_hasta timestamptz;

-- Solo la escribe cobrar(): no se da permiso de alta ni de cambio al personal.

create or replace function public.cobrar(p_numero integer, p_medio text) returns public.socios
  language plpgsql security definer set search_path = ''
as $$
declare
  s public.socios;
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

  insert into public.pagos (socio_numero, monto, medio, registrado_por)
  select p_numero, precio, p_medio, auth.uid() from public.planes where nombre = s.plan;

  update public.socios
  set ultimo_pago = v_hoy,
      pase_hasta = case when s.plan = 'Diario' then v_pase end,
      vencimiento = case
        when s.plan = 'Diario' then v_hoy + 1
        -- Viniendo de un pase, el mes empieza hoy y no cuando terminaba el pase.
        when s.pase_hasta is not null then (v_hoy + interval '1 month')::date
        else (greatest(s.vencimiento, v_hoy) + interval '1 month')::date
      end
  where numero = p_numero
  returning * into s;

  return s;
end
$$;

create or replace function privado.anotar_ingreso(s public.socios) returns jsonb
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

  if s.plan = 'Diario' then
    if coalesce(s.pase_hasta <= now(), s.vencimiento < v_hoy) then v_aviso := 'sin-pase'; end if;
  elsif s.vencimiento < v_hoy then
    v_aviso := 'vencida';
  elsif s.plan = '3 días'
    and (select count(*) from public.ingresos
         where socio_numero = s.numero and fecha >= v_lunes and fecha < v_hoy) >= 3 then
    v_aviso := 'sin-dias';
  end if;

  return jsonb_build_object('nombre', split_part(btrim(s.nombre), ' ', 1), 'nuevo', v_nuevo, 'aviso', v_aviso);
end
$$;
