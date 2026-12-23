-- Crea el perfil del primer dueño. No es una migración: se corre una sola vez, a mano.
--
-- 1. En el panel de Supabase: Authentication → Users → Add user, con correo (no uses tu Gmail ni otro)
--    <DNI>@gimnasio.local (el DNI sin puntos), una contraseña y "Auto Confirm User" marcado.
-- 2. En SQL Editor, reemplaza el DNI y el nombre de abajo y ejecuta.
-- No guardes tus datos reales en este archivo.

insert into public.perfiles (id, dni, nombre, rol)
select id, '00000000', 'Nombre del dueño', 'dueno'
from auth.users
where email = '00000000@gimnasio.local';
