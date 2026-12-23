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

Tener a mano el archivo `gimnasio-respaldo-AAAA-MM-DD.json`: lo primero que hace Claude es pedirlo y cargarlo
(los pasos están al principio de `Estado.md`).

Abrir la terminal dentro de la carpeta y ejecutar `claude`. Lee solo `CLAUDE.md`, `Reglas.md` y `Estado.md`.
Para arrancar basta con escribir: "lee Estado.md y CONTINUAR.md y sigamos".

## 3. Los datos no viajan con el repositorio

Todo lo cargado desde la app (clientes, cobros, caja, clases, rutinas, asistencia, tema) está en el
navegador de la PC donde se cargó. En la otra PC la app arranca con los datos de ejemplo.

Para llevarlos: en la PC vieja, con el rol de dueño, **Ajustes → Descargar todo**. Baja un Excel para
leer y un archivo `gimnasio-respaldo-AAAA-MM-DD.json`. En la nueva, **Ajustes → Cargar copia** con ese
`.json`. Esos archivos tienen datos de clientes: no subirlos al repositorio.

## 4. Dónde está cada cosa

| Archivo o carpeta | Qué tiene |
| --- | --- |
| `Estado.md` | Lo hecho, lo que sigue y lo que falta |
| `Reglas.md` | Cómo trabajar (preguntar antes, mostrar opciones, orden de etapas) |
| `PRODUCT.md` / `DESIGN.md` | Decisiones del producto y del diseño |
| `frontend/` | La app |
| `backend/` | Supabase (todavía vacío) |
| `frontend/src/features/<modulo>/` | Socios, asistencia, clases, rutinas, caja, reportes, panel, inicio |
| `frontend/src/components/`, `frontend/src/lib/` | Lo compartido |
| `.claude/` | Skill `impeccable` (diseño y vistas previas) |

## 5. Para saber

- Se entra con DNI y contraseña. En cada PC hay que crear `frontend/.env.local` con `VITE_SUPABASE_URL` y
  `VITE_SUPABASE_PUBLISHABLE_KEY` (están en el panel de Supabase). Sin ese archivo la app no abre.
- El dueño puede ver la app como otro rol desde el engranaje (**Ajustes**). Socios y pagos están en Supabase; caja, asistencia, clases y rutinas, en el navegador.
- La vista de socio es la de "Tomás Vega" y la de profesor, la de "Ana Ruiz" (ejemplos).
- El historial de meses anteriores en Reportes es inventado (`frontend/src/features/reportes/datos.ts`).
- Blender (modelos 3D) se configura aparte en cada PC; los pasos están en `Estado.md`.
