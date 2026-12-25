# Backend

El backend es Supabase (base de datos y autenticación); no hay servidor propio.

| Archivo o carpeta | Qué tiene |
| --- | --- |
| `supabase/migrations/` | 1) tablas, 2) operaciones (cobrar, registrar ingreso), 3) permisos y Row Level Security, 4) cuentas de socios, 5) pase Diario hasta el día siguiente, 6) el autoservicio no registra a quien debe, 7) los movimientos de caja se anulan, 8) clases con el profesor escrito, que se pueden dar de baja, 9) anular cobros, no cobrar al que está al día, meta mensual y clases sin repetir |
| `supabase/primer_dueno.sql` | Se corre una vez a mano, para crear la cuenta del dueño |
| `supabase/pruebas/probar.sh` | Prueba las migraciones en un Postgres local descartable (necesita Docker) |

En el proyecto de Supabase están aplicadas de la 1 a la 8 (2026-12-25). **Falta aplicar la 9, antes de publicar el frontend que la usa.** Los cambios van en archivos nuevos.

Al crear el proyecto, desactivar el registro público: Authentication → Sign In / Providers → "Allow new users to sign up".

Las claves no van acá: el frontend usa solo la pública, en `frontend/.env.local`.
