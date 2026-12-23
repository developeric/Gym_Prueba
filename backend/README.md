# Backend

El backend es Supabase (base de datos y autenticación); no hay servidor propio.

| Archivo o carpeta | Qué tiene |
| --- | --- |
| `supabase/migrations/` | 1) tablas, 2) operaciones (cobrar, registrar ingreso), 3) permisos y Row Level Security |
| `supabase/primer_dueno.sql` | Se corre una vez a mano, para crear la cuenta del dueño |
| `supabase/pruebas/probar.sh` | Prueba las migraciones en un Postgres local descartable (necesita Docker) |

Las migraciones todavía no se aplicaron en ninguna base. Una vez aplicadas, los cambios van en archivos nuevos.

Al crear el proyecto, desactivar el registro público: Authentication → Sign In / Providers → "Allow new users to sign up".

Las claves no van acá: el frontend usa solo la pública, en `frontend/.env.local`.
