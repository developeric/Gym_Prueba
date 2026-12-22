# Estado del proyecto

Última actualización: 2026-12-22

## Etapa actual

**1. Diseño funcional** — layout, navegación por rol y panel del dueño listos (estilo "Estudio", ver `DESIGN.md`).

## Hecho

- [x] Proyecto React + TypeScript + Vite
- [x] Tailwind CSS
- [x] CLAUDE.md, Reglas.md y Estado.md
- [x] Skill `impeccable` instalada en `.claude/` (el proyecto se trabaja solo con Claude)

- [x] Layout y navegación de los 4 roles, con selector de vista provisorio
- [x] Panel del dueño con mancuerna 3D (three.js) e inicios básicos de los otros roles, con datos de ejemplo
- [x] Modo claro y oscuro ("Negro profundo") con botón arriba a la derecha; arranca según Windows y guarda la elección
- [x] Socios ("Lista y ficha"): 40 de ejemplo, búsqueda, filtros, alta, edición, cobro e importar/exportar Excel
- [x] Lista en grande en dos columnas, 10 por página; la ficha se abre a la derecha al elegir un socio
- [x] Panel calculado desde la lista de socios; botón + de contacto en todas las pantallas

## Pendiente

### Diseño funcional
- [ ] Socios y cuotas: definir planes y precios reales (los actuales son de ejemplo), dar de baja socios e historial de pagos
- [ ] Cargar los enlaces reales de WhatsApp, Instagram y ubicación
- [ ] Asistencia (registro de ingresos)
- [ ] Clases y rutinas (turnos, profesores, rutinas)
- [ ] Caja y reportes (ingresos, egresos, estadísticas)

### Mejoras visuales (look más premium y profesional)
- [ ] Modelos 3D con Blender: crearlos, descargarlos de internet o modificarlos, y usarlos en three.js (mancuerna del panel, cuerpo en rutinas, plano en asistencia)
  - Antes: abrir Blender, actualizar el complemento MCP (`uvx mcp-for-blender install-addon`), reactivarlo y conectar el servidor
  - Revisar la licencia de cada modelo descargado y optimizar su peso (formato `.glb`)
- [x] Animaciones con desenfoque y fundido (secciones, roles, modo, entradas) y botón para activarlas o desactivarlas

### Después
- [ ] Responsive
- [ ] Supabase (tablas, autenticación, RLS)
- [ ] Deploy en Vercel
- [ ] PWA instalable
