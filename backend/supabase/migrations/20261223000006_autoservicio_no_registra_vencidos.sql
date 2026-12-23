-- En el autoservicio, con la cuota vencida o sin pase se avisa y no se registra el ingreso.
-- Recepción puede registrarlo igual con registrar_ingreso().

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
    return jsonb_build_object('nombre', split_part(btrim(s.nombre), ' ', 1), 'nuevo', false, 'registrado', false, 'aviso', v_aviso);
  end if;

  return privado.anotar_ingreso(s) || jsonb_build_object('registrado', true);
end
$$;
