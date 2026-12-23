# Gimnasio — app de gestión

Aplicación web para administrar un gimnasio: socios y cuotas, asistencia, clases y rutinas, caja y reportes.

@Reglas.md
@Estado.md

## Carpetas

- `frontend/` — la app (React + Vite), con su `package.json`
- `backend/` — Supabase: tablas y reglas de acceso (no hay servidor propio)

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4 (plugin de Vite, sin `tailwind.config.js`)
- Lint: oxlint
- Más adelante: Supabase (base de datos y autenticación), Vercel (hosting del frontend) y PWA

## Comandos

Desde la raíz (llaman a los de `frontend/`):

- `npm install` — instala las dependencias
- `npm run dev` — servidor de desarrollo
- `npm run build` — chequeo de tipos y build de producción
- `npm run lint` — lint
- `npm run preview` — probar el build localmente
