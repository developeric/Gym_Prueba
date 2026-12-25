-- Pruebas de permisos y de operaciones. Cualquier fallo corta la ejecución.
create schema prueba;
grant usage on schema prueba to anon, authenticated;

create function prueba.igual(obtenido anyelement, esperado anyelement, caso text) returns void
  language plpgsql as $$
begin
  if obtenido is distinct from esperado then
    raise exception 'FALLA: % (se esperaba %, se obtuvo %)', caso, esperado, obtenido;
  end if;
  raise notice 'ok: %', caso;
end $$;

-- La orden debe ser rechazada: por error, o por no alcanzar ninguna fila.
create function prueba.rechaza(orden text, caso text) returns void
  language plpgsql as $$
declare filas bigint;
begin
  begin
    execute orden;
    get diagnostics filas = row_count;
  exception when others then
    raise notice 'ok: % (%)', caso, sqlerrm;
    return;
  end;
  if filas > 0 then raise exception 'FALLA: % (se permitió)', caso; end if;
  raise notice 'ok: % (sin filas)', caso;
end $$;

grant execute on all functions in schema prueba to anon, authenticated;

insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000d'), ('00000000-0000-0000-0000-00000000000e'),
  ('00000000-0000-0000-0000-00000000000f'), ('00000000-0000-0000-0000-000000000010'),
  ('00000000-0000-0000-0000-000000000099');
insert into public.perfiles (id, dni, nombre, rol) values
  ('00000000-0000-0000-0000-00000000000d', '11111111', 'Dueño Prueba', 'dueno'),
  ('00000000-0000-0000-0000-00000000000e', '22222222', 'Recepción Prueba', 'recepcion'),
  ('00000000-0000-0000-0000-00000000000f', '33333333', 'Profe Uno', 'profesor'),
  ('00000000-0000-0000-0000-000000000010', '44444444', 'Profe Dos', 'profesor');

-- Sin sesión (la clave pública sola) no se puede nada.
set role anon;
select prueba.rechaza('select * from public.socios', 'anónimo no lee socios');
select prueba.rechaza('select * from public.planes', 'anónimo no lee planes');
select prueba.rechaza('select public.registrar_ingreso_por_dni(''30000000'')', 'anónimo no registra ingresos');
select prueba.rechaza('select * from public.lista_de_socios()', 'anónimo no lista socios');

-- Recepción
reset role;
set role authenticated;
set prueba.usuario = '00000000-0000-0000-0000-00000000000e';

insert into public.socios (dni, nombre, plan, vencimiento) values
  ('30000000', 'Ana Prueba', '6 días', privado.hoy() - 5),
  ('30000001', 'Beto Prueba', 'Diario', privado.hoy() - 1),
  ('30000002', 'Carla Prueba', '3 días', privado.hoy() + 5);
select prueba.igual((select array_agg(numero order by numero) from public.socios), array[1, 2, 3], 'numera los socios');
select prueba.rechaza('insert into public.socios (dni, nombre, plan, vencimiento) values (''30000000'', ''X'', ''Diario'', now())', 'DNI repetido');

select prueba.igual(public.registrar_ingreso_por_dni('30000000') ->> 'aviso', 'vencida', 'aviso de cuota vencida');
select prueba.igual(public.registrar_ingreso_por_dni('30000000') ->> 'registrado', 'false', 'autoservicio: vencida no se registra');
select prueba.igual((select count(*) from public.ingresos), 0::bigint, 'no quedó anotado');
select prueba.igual(public.registrar_ingreso(1) ->> 'nuevo', 'true', 'recepción sí puede registrarlo');
select prueba.igual(public.registrar_ingreso(1) ->> 'nuevo', 'false', 'no cuenta dos veces el ingreso');
select prueba.igual(public.registrar_ingreso_por_dni('30000001') ->> 'aviso', 'sin-pase', 'aviso de pase diario');
select prueba.igual(public.registrar_ingreso(3) ->> 'aviso', null, 'socio al día, sin aviso');
select prueba.igual(public.registrar_ingreso_por_dni('99999999'), null, 'DNI desconocido');
select prueba.igual((select count(*) from public.ingresos), 2::bigint, 'el pase vencido tampoco quedó anotado');

select public.cobrar(1, 'Efectivo');
select prueba.igual((select vencimiento from public.socios where numero = 1),
  (privado.hoy() + interval '1 month')::date, 'cuota vencida: un mes desde hoy');
select public.cobrar(3, 'Tarjeta');
select prueba.igual((select vencimiento from public.socios where numero = 3),
  (privado.hoy() + 5 + interval '1 month')::date, 'cuota vigente: un mes desde el vencimiento');
select public.cobrar(2, 'Transferencia');
select prueba.igual((select to_char(pase_hasta at time zone 'America/Argentina/Buenos_Aires', 'YYYY-MM-DD HH24:MI:SS') from public.socios where numero = 2),
  to_char(privado.hoy() + 1, 'YYYY-MM-DD') || ' 23:59:59', 'pase diario: hasta las 23:59 del día siguiente');
select prueba.igual((select vencimiento from public.socios where numero = 2), privado.hoy() + 1, 'el vencimiento del pase es mañana');
select prueba.igual(public.registrar_ingreso(2) ->> 'aviso', null, 'con el pase vigente no hay aviso');
select prueba.rechaza('update public.socios set pase_hasta = now() + interval ''1 year'' where numero = 2', 'nadie alarga un pase a mano');
reset role;
update public.socios set pase_hasta = now() - interval '1 minute' where numero = 2;
set role authenticated;
select prueba.igual(public.registrar_ingreso(2) ->> 'aviso', 'sin-pase', 'terminado el pase avisa');
reset role;
update public.socios set plan = '3 días' where numero = 2;
set role authenticated;
select public.cobrar(2, 'Efectivo');
select prueba.igual((select vencimiento from public.socios where numero = 2), (privado.hoy() + interval '1 month')::date, 'de pase a cuota: un mes desde hoy');
reset role;
delete from public.pagos where socio_numero = 2 and monto = 30000;
update public.socios set plan = 'Diario' where numero = 2;
set role authenticated;
select prueba.igual((select sum(monto) from public.pagos), 90000::bigint, 'cobra el precio de cada plan');

insert into public.movimientos (tipo, concepto, categoria, monto, medio) values ('egreso', 'Hoy', 'Otros', 100, 'Efectivo');
insert into public.cierres (cambio_inicial, contado, esperado) values (0, 10, 10);
select prueba.rechaza('insert into public.pagos (socio_numero, monto, medio, registrado_por) values (1, 1, ''Efectivo'', auth.uid())', 'no anota pagos a mano');
select prueba.rechaza('delete from public.pagos', 'no borra pagos');
select prueba.rechaza('delete from public.socios', 'no borra socios');
select prueba.rechaza('insert into public.movimientos (tipo, concepto, categoria, monto, medio, fecha) values (''egreso'', ''Ayer'', ''Otros'', 1, ''Efectivo'', privado.hoy() - 1)', 'recepción no carga en otro día');
select prueba.rechaza('insert into public.movimientos (tipo, concepto, categoria, monto, medio, registrado_por) values (''egreso'', ''X'', ''Otros'', 1, ''Efectivo'', ''00000000-0000-0000-0000-00000000000d'')', 'no firma como otra persona');
select prueba.rechaza('update public.planes set precio = 1', 'recepción no cambia precios');
select prueba.rechaza('update public.perfiles set rol = ''dueno'' where id = auth.uid()', 'recepción no se hace dueño');
select prueba.igual((select count(*) from public.perfiles), 1::bigint, 'recepción solo ve su perfil');
select prueba.rechaza('insert into public.rutina_ejercicios (socio_numero, dia, nombre, grupo, series, repeticiones) values (1, 0, ''X'', ''Pecho'', 1, 1)', 'recepción no arma rutinas');

-- Dueño
set prueba.usuario = '00000000-0000-0000-0000-00000000000d';
insert into public.movimientos (tipo, concepto, categoria, monto, medio, fecha) values ('egreso', 'Ayer', 'Otros', 1, 'Efectivo', privado.hoy() - 1);
select prueba.igual((select count(*) from public.movimientos), 2::bigint, 'dueño ve todos los movimientos');
insert into public.clases (id, nombre, profesor_id, dia, hora) values
  ('00000000-0000-0000-0000-0000000000c1', 'Funcional', '00000000-0000-0000-0000-00000000000f', 0, '08:00');
select prueba.rechaza('insert into public.clases (nombre, profesor_id, dia, hora) values (''X'', auth.uid(), 5, ''08:00'')', 'sábado fuera de horario');
select prueba.rechaza('update public.perfiles set activo = false where id = auth.uid()', 'dueño no se desactiva solo');

set prueba.usuario = '00000000-0000-0000-0000-00000000000e';
select prueba.igual((select count(*) from public.movimientos), 1::bigint, 'recepción solo ve los movimientos de hoy');
select prueba.rechaza('delete from public.movimientos where concepto = ''Ayer''', 'recepción no quita los de otro día');
insert into public.inscripciones values ('00000000-0000-0000-0000-0000000000c1', 1, privado.hoy());

-- Profesor dueño de la clase
set prueba.usuario = '00000000-0000-0000-0000-00000000000f';
select prueba.igual((select count(*) from public.socios), 0::bigint, 'profesor no ve las fichas de socios');
select prueba.igual((select count(*) from public.pagos), 0::bigint, 'profesor no ve pagos');
select prueba.igual((select count(*) from public.movimientos), 0::bigint, 'profesor no ve la caja');
select prueba.igual((select count(*) from public.lista_de_socios()), 3::bigint, 'profesor ve los nombres');
select prueba.rechaza('select public.cobrar(1, ''Efectivo'')', 'profesor no cobra');
select prueba.rechaza('select public.registrar_ingreso(1)', 'profesor no registra ingresos al gimnasio');
insert into public.presentes values ('00000000-0000-0000-0000-0000000000c1', 1, privado.hoy());
insert into public.rutina_ejercicios (socio_numero, dia, nombre, grupo, series, repeticiones) values (1, 0, 'Sentadilla', 'Piernas', 4, 10);
select prueba.rechaza('insert into public.clases (nombre, profesor_id, dia, hora) values (''X'', ''00000000-0000-0000-0000-000000000010'', 0, ''09:00'')', 'profesor no crea clases de otro');

-- Otro profesor
set prueba.usuario = '00000000-0000-0000-0000-000000000010';
select prueba.rechaza('delete from public.presentes', 'otro profesor no quita presentes');
select prueba.rechaza('insert into public.presentes values (''00000000-0000-0000-0000-0000000000c1'', 2, privado.hoy())', 'otro profesor no tilda presentes');

-- Usuario creado en Auth pero sin perfil (por ejemplo, un registro público)
set prueba.usuario = '00000000-0000-0000-0000-000000000099';
select prueba.igual((select count(*) from public.socios), 0::bigint, 'sin perfil no ve socios');
select prueba.igual((select count(*) from public.planes), 0::bigint, 'sin perfil no ve planes');
select prueba.igual((select count(*) from public.lista_de_socios()), 0::bigint, 'sin perfil no ve nombres');
select prueba.rechaza('select public.cobrar(1, ''Efectivo'')', 'sin perfil no cobra');

-- Personal desactivado
reset role;
update public.perfiles set activo = false where dni = '22222222';
set role authenticated;
set prueba.usuario = '00000000-0000-0000-0000-00000000000e';
select prueba.igual((select count(*) from public.socios), 0::bigint, 'desactivado no ve socios');
select prueba.rechaza('select public.cobrar(1, ''Efectivo'')', 'desactivado no cobra');

-- Anulación de movimientos
reset role;
set role authenticated;
set prueba.usuario = '00000000-0000-0000-0000-00000000000d';
insert into public.movimientos (tipo, concepto, categoria, monto, medio) values ('egreso', 'Para anular', 'Otros', 5, 'Efectivo');
select prueba.rechaza('delete from public.movimientos', 'ya no se borran movimientos');
select prueba.rechaza('update public.movimientos set monto = 1', 'no se editan movimientos');
select prueba.rechaza('insert into public.movimientos (tipo, concepto, categoria, monto, medio, anulado_en) values (''egreso'', ''X'', ''Otros'', 1, ''Efectivo'', now())', 'no se cargan ya anulados');
set prueba.usuario = '00000000-0000-0000-0000-00000000000f';
select prueba.rechaza('select public.anular_movimiento(gen_random_uuid())', 'profesor no anula');
reset role;
update public.perfiles set activo = true where dni = '22222222';
set role authenticated;
set prueba.usuario = '00000000-0000-0000-0000-00000000000e';
select prueba.rechaza('select public.anular_movimiento((select id from public.movimientos where concepto = ''Ayer''))', 'recepción no anula los de otro día');
select public.anular_movimiento((select id from public.movimientos where concepto = 'Para anular'));
select prueba.igual((select anulado_nombre from public.movimientos where concepto = 'Para anular'), 'Recepción Prueba', 'queda quién anuló');
select prueba.rechaza('select public.anular_movimiento((select id from public.movimientos where concepto = ''Para anular''))', 'no se anula dos veces');

-- Cierre del día: se puede volver a cerrar
update public.cierres set contado = 11 where fecha = privado.hoy();
select prueba.igual((select contado from public.cierres where fecha = privado.hoy()), 11, 'vuelve a cerrar la caja de hoy');

-- Clases con el profesor escrito, edición y baja
reset role;
set role authenticated;
set prueba.usuario = '00000000-0000-0000-0000-00000000000d';
select prueba.igual((select profesor from public.clases where id = '00000000-0000-0000-0000-0000000000c1'), 'Profe Uno', 'toma el nombre de la cuenta');
insert into public.clases (id, nombre, profesor, dia, hora) values ('00000000-0000-0000-0000-0000000000c2', 'Cross', ' profe dos ', 0, '20:00');
set prueba.usuario = '00000000-0000-0000-0000-000000000010';
insert into public.presentes values ('00000000-0000-0000-0000-0000000000c2', 1, privado.hoy());
select prueba.igual((select count(*) from public.presentes where clase_id = '00000000-0000-0000-0000-0000000000c2'), 1::bigint, 'tilda la clase que lleva su nombre');
set prueba.usuario = '00000000-0000-0000-0000-00000000000f';
select prueba.rechaza('insert into public.presentes values (''00000000-0000-0000-0000-0000000000c2'', 2, privado.hoy())', 'no tilda la clase de otro nombre');
set prueba.usuario = '00000000-0000-0000-0000-00000000000d';
insert into public.inscripciones values ('00000000-0000-0000-0000-0000000000c2', 1, privado.hoy() + 7);
update public.clases set baja = privado.hoy() where id = '00000000-0000-0000-0000-0000000000c2';
select prueba.igual((select count(*) from public.inscripciones where clase_id = '00000000-0000-0000-0000-0000000000c2'), 0::bigint, 'la baja borra los anotados futuros');
select prueba.igual((select count(*) from public.presentes where clase_id = '00000000-0000-0000-0000-0000000000c2'), 1::bigint, 'la asistencia pasada se conserva');
select prueba.rechaza('insert into public.inscripciones values (''00000000-0000-0000-0000-0000000000c2'', 1, privado.hoy())', 'no se anota en una clase de baja');
update public.clases set profesor = 'Otra Persona' where id = '00000000-0000-0000-0000-0000000000c1';
select prueba.igual((select profesor_id from public.clases where id = '00000000-0000-0000-0000-0000000000c1'), null::uuid, 'al cambiar el nombre suelta la cuenta');
update public.clases set profesor = 'Profe Uno' where id = '00000000-0000-0000-0000-0000000000c1';

-- Socio con cuenta (socio número 1)
reset role;
insert into auth.users (id) values ('00000000-0000-0000-0000-000000000020');
update public.socios set cuenta = '00000000-0000-0000-0000-000000000020' where numero = 1;
update public.perfiles set activo = true where dni = '22222222';
set role authenticated;
set prueba.usuario = '00000000-0000-0000-0000-000000000020';

select prueba.igual((select array_agg(numero) from public.socios), array[1], 'socio solo ve su ficha');
select prueba.igual((select count(*) from public.pagos), 1::bigint, 'socio solo ve sus pagos');
select prueba.igual((select count(*) from public.ingresos), 1::bigint, 'socio solo ve sus ingresos');
select prueba.igual((select count(*) from public.rutina_ejercicios), 1::bigint, 'socio ve su rutina');
select prueba.igual((select count(*) from public.clases), 2::bigint, 'socio ve las clases');
select prueba.igual((select count(*) from public.lista_de_profesores()), 2::bigint, 'socio ve los profesores');
select prueba.igual((select count(*) from public.lista_de_socios()), 0::bigint, 'socio no lista a otros');
select prueba.igual((select count(*) from public.movimientos), 0::bigint, 'socio no ve la caja');
select prueba.igual((select count(*) from public.perfiles), 0::bigint, 'socio no ve al personal');
select prueba.rechaza('update public.socios set vencimiento = vencimiento + 30', 'socio no se extiende la cuota');
select prueba.rechaza('select public.cobrar(1, ''Efectivo'')', 'socio no cobra');
select prueba.rechaza('select public.registrar_ingreso(1)', 'socio no registra su ingreso desde casa');
select prueba.rechaza('delete from public.rutina_ejercicios', 'socio no cambia su rutina');
insert into public.inscripciones values ('00000000-0000-0000-0000-0000000000c1', 1,
  privado.hoy() + ((8 - extract(isodow from privado.hoy())::int) % 7));
select prueba.igual((select count(*) from public.inscripciones where fecha >= privado.hoy()) >= 1, true, 'socio se anota');
select prueba.rechaza('insert into public.inscripciones values (''00000000-0000-0000-0000-0000000000c1'', 2, privado.hoy() + ((8 - extract(isodow from privado.hoy())::int) % 7))', 'socio no anota a otro');
select prueba.rechaza('insert into public.inscripciones values (''00000000-0000-0000-0000-0000000000c1'', 1, privado.hoy() + ((8 - extract(isodow from privado.hoy())::int) % 7) - 7)', 'socio no se anota en el pasado');
select prueba.rechaza('insert into public.inscripciones values (''00000000-0000-0000-0000-0000000000c1'', 1, privado.hoy() + ((8 - extract(isodow from privado.hoy())::int) % 7) + 1)', 'socio no se anota en un día sin esa clase');

set prueba.usuario = '00000000-0000-0000-0000-00000000000e';
select prueba.rechaza('insert into public.socios (nombre, plan, vencimiento, cuenta) values (''X'', ''Diario'', now(), auth.uid())', 'recepción no vincula cuentas');
insert into public.socios (nombre, plan, vencimiento) values ('Dana Prueba', 'Diario', privado.hoy());
select prueba.igual((select count(*) from public.socios), 4::bigint, 'recepción sigue dando altas');
update public.socios set baja = privado.hoy() where numero = 1;

set prueba.usuario = '00000000-0000-0000-0000-000000000020';
select prueba.igual((select count(*) from public.socios), 0::bigint, 'socio dado de baja no ve nada');
select prueba.igual((select count(*) from public.pagos), 0::bigint, 'socio dado de baja no ve pagos');
reset role;

-- No se cobra a quien está al día, y los cobros se anulan
set role authenticated;
set prueba.usuario = '00000000-0000-0000-0000-00000000000e';
insert into public.socios (numero, dni, nombre, plan, vencimiento) values (10, '30000010', 'Eva Prueba', '3 días', privado.hoy() - 3);
select public.cobrar(10, 'Efectivo', '6 días');
select prueba.igual((select plan from public.socios where numero = 10), '6 días', 'cobra cambiando de plan');
select prueba.rechaza('select public.cobrar(10, ''Efectivo'')', 'al día no se cobra');
select prueba.rechaza('select public.cobrar(10, ''Efectivo'', ''Diario'')', 'al día no se cobra con otro plan');
select public.anular_pago((select id from public.pagos where socio_numero = 10));
select prueba.igual((select plan || ' ' || vencimiento || ' ' || coalesce(ultimo_pago::text, '-') from public.socios where numero = 10),
  '3 días ' || (privado.hoy() - 3) || ' -', 'anular devuelve plan, vencimiento y último pago');
select prueba.igual((select anulado_nombre from public.pagos where socio_numero = 10), 'Recepción Prueba', 'queda quién anuló el cobro');
select prueba.rechaza('select public.anular_pago((select id from public.pagos where socio_numero = 10))', 'un cobro no se anula dos veces');
select public.cobrar(10, 'Efectivo', 'Diario');
select prueba.rechaza('select public.cobrar(10, ''Efectivo'')', 'con pase vigente no se cobra otro');
select public.cobrar(10, 'Efectivo', '6 días');
select prueba.igual((select vencimiento from public.socios where numero = 10), (privado.hoy() + interval '1 month')::date, 'del pase vigente pasa a mensual');
select prueba.rechaza('update public.pagos set anulado_en = now()', 'no se anulan cobros a mano');
reset role;
-- Las dos órdenes de una misma prueba pueden caer en el mismo instante: se separan.
update public.pagos set hora = hora - interval '1 minute' where socio_numero = 10 and monto = 10000;
set role authenticated;
select prueba.rechaza('select public.anular_pago((select id from public.pagos where socio_numero = 10 and monto = 10000))', 'no se anula un cobro que no es el último');
reset role;
update public.pagos set fecha = fecha - 1 where socio_numero = 10;
set role authenticated;
select prueba.rechaza('select public.anular_pago((select id from public.pagos where socio_numero = 10 and monto = 50000 and anulado_en is null))', 'recepción no anula cobros de otro día');
set prueba.usuario = '00000000-0000-0000-0000-00000000000f';
select prueba.rechaza('select public.anular_pago(gen_random_uuid())', 'profesor no anula cobros');
select prueba.igual((select count(*) from public.ajustes), 0::bigint, 'profesor no ve la meta');

-- Meta mensual y clases repetidas
set prueba.usuario = '00000000-0000-0000-0000-00000000000e';
select prueba.rechaza('update public.ajustes set meta = 1', 'recepción no cambia la meta');
set prueba.usuario = '00000000-0000-0000-0000-00000000000d';
update public.ajustes set meta = 500000, mostrar_meta = true;
select prueba.igual((select meta from public.ajustes), 500000, 'dueño cambia la meta');
insert into public.clases (nombre, profesor, dia, hora) values ('Repetida', 'Profe', 1, '10:00');
select prueba.rechaza('insert into public.clases (nombre, profesor, dia, hora) values (''repetida '', ''profe'', 1, ''10:00'')', 'no se repite una clase');

-- Todas las tablas con Row Level Security
reset role;
select prueba.igual((select count(*) from pg_tables where schemaname = 'public' and not rowsecurity), 0::bigint, 'RLS en todas las tablas');
