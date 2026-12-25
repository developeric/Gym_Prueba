# Continuar en otra PC

## 1. Instalar

Hace falta [Node.js](https://nodejs.org) 22 o más nuevo y [Git](https://git-scm.com).

```bash
git clone https://github.com/developeric/Gym_Prueba.git
cd Gym_Prueba
npm install
npm run dev
```

La app abre en `http://localhost:5173`. Antes de dar algo por terminado: `npm run build` y `npm run lint`.

## 2. Seguir con Claude Code

Abrir la terminal dentro de la carpeta y ejecutar `claude`. Lee solo `CLAUDE.md`, `Reglas.md` y `Estado.md`.
Para arrancar basta con escribir: "lee Estado.md y CONTINUAR.md y sigamos".

## 3. Los datos están en Supabase

Clientes, cobros, caja, asistencia, clases y rutinas se ven en cualquier PC al iniciar sesión.
El dueño puede bajar todo en Excel desde **Ajustes → Descargar todo**. Ese archivo tiene datos de
clientes: no subirlo al repositorio.

## 4. Dónde está cada cosa

| Archivo o carpeta | Qué tiene |
| --- | --- |
| `Estado.md` | Lo hecho, lo que sigue y lo que falta |
| `Reglas.md` | Cómo trabajar (preguntar antes, mostrar opciones, orden de etapas) |
| `PRODUCT.md` / `DESIGN.md` | Decisiones del producto y del diseño |
| `frontend/` | La app |
| `backend/` | Supabase: migraciones SQL y pruebas |
| `frontend/src/features/<modulo>/` | Socios, asistencia, clases, rutinas, caja, reportes, panel, inicio |
| `frontend/src/components/`, `frontend/src/lib/` | Lo compartido |
| `.claude/` | Skill `impeccable` (diseño y vistas previas) |

## 5. Para saber

- Se entra con DNI y contraseña. En cada PC hay que crear `frontend/.env.local` con `VITE_SUPABASE_URL` y
  `VITE_SUPABASE_PUBLISHABLE_KEY` (están en el panel de Supabase). Sin ese archivo la app no abre.
- El dueño puede ver la app como otro rol desde el engranaje (**Ajustes**). Todos los datos están en Supabase.
- En "Ver como" profesor o socio, el dueño elige en Ajustes a quién ver.
- Blender (modelos 3D) se configura aparte en cada PC; los pasos están en `Estado.md`.
