# Estado del proyecto

Última actualización: 2026-12-22

## Etapa actual

**2. Responsive** — diseño de escritorio y adaptación a celular y tablet listos (falta probar en equipos reales). Sigue la etapa 3: Supabase, Vercel y PWA.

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
- [x] Asistencia: ingreso desde recepción y modo autoservicio, aviso de cuota vencida con cobro, sin límite de tiempo
- [x] Planes Diario (pase), 3 días y 6 días; alta de cliente con nombre, teléfono y plan (recepción y dueño); registro de pagos
- [x] Clases sin cupo por día (anotan socio y recepción) y rutinas por cliente con figura 3D simple
- [x] Caja: ingresos y egresos, medio de pago y cierre con conteo. Reportes del dueño con Excel y detalle por mes y semana (hora y medio de pago en todos los movimientos)
- [x] Baja y reactivación de clientes, historial de pagos, "Mi cuota" del socio y asistencia del profesor

## Pendiente

### Diseño funcional
- [ ] Definir la meta mensual real (hoy $2.400.000 de ejemplo)
- [ ] Cargar el enlace de la ubicación (WhatsApp e Instagram ya están)
- [ ] Clases: cargar el horario y los profesores reales
- [ ] Rutinas: imágenes, GIFs o videos de cada ejercicio (más adelante)
- [ ] Caja y reportes: cargar el historial real (hoy los meses anteriores y la semana de asistencia son de ejemplo)

### Mejoras visuales (look más premium y profesional)
- [ ] Modelos 3D con Blender: crearlos, descargarlos de internet o modificarlos, y usarlos en three.js (mancuerna del panel, cuerpo en rutinas, plano en asistencia)
  - Antes: abrir Blender, actualizar el complemento MCP (`uvx mcp-for-blender install-addon`), reactivarlo y conectar el servidor
  - Revisar la licencia de cada modelo descargado y optimizar su peso (formato `.glb`)
- [x] Animaciones con desenfoque y fundido (secciones, roles, modo, entradas) y botón para activarlas o desactivarlas

### Después
- [x] Responsive: barra inferior en celular y tablet, y celular con "Dato destacado" (falta probar en equipos reales)
- [ ] Supabase (tablas, autenticación, RLS)
- [ ] Deploy en Vercel
- [ ] PWA instalable
