-- La clase guarda el nombre del profesor (la cuenta es opcional) y se puede dar de baja.

alter table public.clases
  add column profesor text,
  add column baja date,
  alter column profesor_id drop not null;
update public.clases c set profesor = p.nombre from public.perfiles p where p.id = c.profesor_id;
alter table public.clases
  alter column profesor set not null,
  add constraint clases_profesor_check check (btrim(profesor) <> '');
grant update (profesor, baja) on public.clases to authenticated;

-- Completa el nombre si llega solo la cuenta; si se cambia el nombre, se suelta la cuenta anterior.
create function privado.completar_profesor() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.profesor is null then
      new.profesor := (select nombre from public.perfiles where id = new.profesor_id);
    end if;
  elsif new.profesor is distinct from old.profesor and new.profesor_id is not distinct from old.profesor_id then
    new.profesor_id := null;
  end if;
  return new;
end
$$;
create trigger completar_profesor before insert or update on public.clases
  for each row execute function privado.completar_profesor();

-- Un profesor con cuenta tilda sus clases: las vinculadas a ella o las que llevan su nombre.
create function privado.es_mi_clase(p_clase uuid) returns boolean
  language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.clases c, public.perfiles p
    where c.id = p_clase and p.id = auth.uid() and p.activo and p.rol = 'profesor'
      and (c.profesor_id = p.id or (c.profesor_id is null and lower(btrim(c.profesor)) = lower(btrim(p.nombre))))
  )
$$;
revoke execute on function privado.es_mi_clase(uuid) from public, anon;
grant execute on function privado.es_mi_clase(uuid) to authenticated, service_role;

drop policy agregar on public.presentes;
drop policy quitar on public.presentes;
create policy agregar on public.presentes for insert to authenticated
  with check ((select privado.mi_rol()) = 'dueno' or privado.es_mi_clase(clase_id));
create policy quitar on public.presentes for delete to authenticated
  using ((select privado.mi_rol()) = 'dueno' or privado.es_mi_clase(clase_id));

-- En una clase dada de baja no se anota ni se tilda a nadie.
create function privado.clase_vigente() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.clases where id = new.clase_id and baja is not null) then
    raise exception 'La clase está dada de baja';
  end if;
  return new;
end
$$;
create trigger clase_vigente before insert on public.inscripciones
  for each row execute function privado.clase_vigente();
create trigger clase_vigente before insert on public.presentes
  for each row execute function privado.clase_vigente();

-- Al darla de baja o cambiarle el día se borran los anotados de fechas que ya no corresponden.
create function privado.limpiar_anotados() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.inscripciones
  where clase_id = new.id and fecha > privado.hoy()
    and (new.baja is not null or extract(isodow from fecha) - 1 <> new.dia);
  return null;
end
$$;
create trigger limpiar_anotados after update of dia, baja on public.clases
  for each row execute function privado.limpiar_anotados();
