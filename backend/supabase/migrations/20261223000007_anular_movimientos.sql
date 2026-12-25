-- Los movimientos de caja ya no se borran: se anulan y queda quién y cuándo.

alter table public.movimientos
  add column anulado_en timestamptz,
  add column anulado_por uuid references public.perfiles (id),
  -- Nombre al momento de anular: recepción no puede leer los perfiles de otros.
  add column anulado_nombre text;

drop policy quitar on public.movimientos;
revoke delete, insert on public.movimientos from authenticated;
-- Las columnas de anulación solo las escribe anular_movimiento().
grant insert (tipo, concepto, categoria, monto, medio, fecha, hora, registrado_por) on public.movimientos to authenticated;

create function public.anular_movimiento(p_id uuid) returns void
  language plpgsql security definer set search_path = ''
as $$
declare
  v_rol text := coalesce(privado.mi_rol(), '');
begin
  if v_rol not in ('dueno', 'recepcion') then
    raise exception 'No tienes permiso para anular' using errcode = '42501';
  end if;

  update public.movimientos
  set anulado_en = now(),
      anulado_por = auth.uid(),
      anulado_nombre = (select nombre from public.perfiles where id = auth.uid())
  where id = p_id and anulado_en is null
    -- Recepción, solo los del día.
    and (v_rol = 'dueno' or fecha = privado.hoy());

  if not found then
    raise exception 'No se puede anular ese movimiento';
  end if;
end
$$;

revoke execute on function public.anular_movimiento(uuid) from public, anon;
grant execute on function public.anular_movimiento(uuid) to authenticated, service_role;
