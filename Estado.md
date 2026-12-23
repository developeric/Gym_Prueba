# Estado del proyecto

Última actualización: 2026-12-23

## Primero: cargar los datos (Claude, hazlo antes que nada)

En una PC donde todavía no se cargaron, antes de cualquier otra tarea:

1. Pedir al usuario el archivo `gimnasio-respaldo-AAAA-MM-DD.json` (lo baja en la otra PC con
   **Ajustes → Descargar todo**). No está en el repositorio porque tiene datos de clientes.
2. Instalar y arrancar la app (`npm install`, `npm run dev`).
3. Cargarlo con el rol de dueño en **Ajustes → Cargar copia** y confirmar. Si Claude controla el
   navegador, avisar antes que reemplaza los datos de ese equipo.
4. Verificar que aparezcan los clientes y la caja, y marcar la casilla de abajo sin subirla al repositorio.

- [ ] Datos cargados en esta PC

Si el usuario no tiene el archivo, avisar que la app queda con los datos de ejemplo y seguir.

## Etapa actual

**Terminadas las etapas 1 (diseño funcional) y 2 (responsive). Sigue la etapa 3: Supabase, Vercel y PWA.**
El código está en https://github.com/developeric/Gym_Prueba. Para retomarlo en otra PC, ver `CONTINUAR.md`.

## Hecho

### Base
- [x] React 19 + TypeScript + Vite + Tailwind CSS 4, lint con oxlint
- [x] Documentos del proyecto y skill `impeccable` en `.claude/`
- [x] Proyecto separado en `frontend/` (la app) y `backend/` (Supabase), con los comandos desde la raíz
- [x] Estilo "Estudio" (blanco, gris y rojo), modo claro y oscuro, animaciones que se pueden apagar

### Funciones (datos guardados en el navegador)
- [x] Cuatro roles: dueño, recepción, profesor y socio (se cambian desde Ajustes, provisorio)
- [x] Panel del dueño: pagos del mes con mancuerna 3D, socios activos e inactivos, ingresos y vencidas
- [x] Socios: alta, edición, baja y reactivación, búsqueda, filtros, historial de pagos, importar y exportar Excel
- [x] Planes: Diario $10.000, 3 días $30.000, 6 días $50.000
- [x] Asistencia: ingreso desde recepción y modo autoservicio, aviso de cuota vencida
- [x] Clases sin cupo por día; el profesor tilda quién asistió. No se pueden quitar clases
- [x] Rutinas por cliente con figura 3D simple
- [x] Caja: ingresos y egresos con medio de pago y hora, cierre con conteo
- [x] Reportes del dueño: detalle por mes y semana, asistencia y exportación a Excel
- [x] "Mi cuota" y "Mi rutina" del socio
- [x] Ajustes del dueño: descargar todo (Excel y copia de respaldo) y cargar una copia
- [x] Horario del sábado (13 a 22) y enlaces de WhatsApp e Instagram

### Responsive
- [x] Barra inferior en celular y tablet; en celular, estilo "Dato destacado"
- [x] Ajustes (engranaje) con rol, animaciones y modo claro/oscuro

## Lo que tenemos que hacer (en este orden)

1. [ ] Probar la app en un celular y una tablet reales
2. [ ] Supabase: tablas, autenticación por rol y Row Level Security
   - [x] SQL de tablas, operaciones y permisos en `backend/supabase/`, probado en local (sin aplicar)
   - [ ] Crear el proyecto en Supabase, aplicar el SQL y crear la cuenta del dueño
   - [ ] Conectar la app: inicio de sesión, DNI en socios, datos reales y clave para salir del autoservicio
   - [ ] Función para que el dueño cree cuentas del personal y restablezca contraseñas
3. [ ] Decidir qué pasa con los datos de ejemplo (la base real debería empezar vacía o con los clientes reales)
4. [ ] Deploy en Vercel
5. [ ] PWA instalable

Antes de un deploy o de cambios en la base real hay que pedir confirmación. Las claves van en `frontend/.env.local`.
En Vercel, el directorio raíz del proyecto es `frontend`.

## Decisiones para Supabase (2026-12-23)

- La base arranca vacía; los datos se cargan después desde la app.
- El socio no tiene cuenta: al llegar marca su DNI y solo se registra el ingreso (con aviso si la cuota está vencida).
  A los socios los dan de alta recepción o el dueño.
- Dueño, recepción y profesores inician sesión con DNI y contraseña. Las contraseñas olvidadas las restablece el dueño.
- Cada socio conserva su número de socio y suma el DNI.
- Falta definir qué pasa con "Mi cuota" y "Mi rutina", ya que el socio no inicia sesión.

## Falta (no bloquea lo anterior)

### Datos reales
- [ ] Meta mensual (hoy $2.400.000 de ejemplo)
- [ ] Enlace de la ubicación
- [ ] Horario de clases y profesores
- [ ] Historial de meses anteriores en Reportes (hoy es inventado)

### Más adelante
- [ ] Imágenes, GIFs o videos de cada ejercicio
- [ ] Corregir o editar una clase creada por error
- [ ] Proteger con clave la salida del autoservicio (con los usuarios de Supabase)
- [ ] Modelos 3D: la mancuerna queda como está; el cuerpo de Rutinas usará un modelo anatómico
  - Modelo: BodyParts3D (CC BY 4.0, con crédito "BodyParts3D, © The Database Center for Life Science"), https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
  - Descartado Z-Anatomy: obliga a compartir el código de la app y desde 2027 no permite uso comercial
  - Estilo elegido (2026-12-22): "liso de estudio" en los tres, el mismo que ya usa la app
  - MCP instalado y conectado (2026-12-22): Blender en `~/Aplicaciones/blender-5.3.1`
  - Primer armado en `../Gym_Modelos/cuerpo.blend` (fuera del repo), agrupado por músculo. Falta: dorsal ancho (no viene en el modelo), aligerar, exportar `.glb` y ponerlo en Rutinas con el crédito
  - Revisar la licencia de cada modelo descargado y optimizar su peso (formato `.glb`)
- [x] Plano de asistencia en 2D con lista de zonas, sin cantidades (distribución inventada: falta la real)
