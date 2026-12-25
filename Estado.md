# Estado del proyecto

Última actualización: 2026-12-25

## Etapa actual

**Terminadas las etapas 1 (diseño funcional) y 2 (responsive). Sigue la etapa 3: Supabase, Vercel y PWA.**
El código está en https://github.com/developeric/Gym_Prueba. Para retomarlo en otra PC, ver `CONTINUAR.md`.

## Hecho

### Base
- [x] React 19 + TypeScript + Vite + Tailwind CSS 4, lint con oxlint
- [x] Documentos del proyecto y skill `impeccable` en `.claude/`
- [x] Proyecto separado en `frontend/` (la app) y `backend/` (Supabase), con los comandos desde la raíz
- [x] Estilo "Estudio" (blanco, gris y rojo), modo claro y oscuro, animaciones que se pueden apagar
- [x] Desplegables con el estilo de la app, ventanas grises y mancuerna de carga

### Funciones (todos los datos en Supabase)
- [x] Cuatro roles: dueño, recepción, profesor y socio (se cambian desde Ajustes, provisorio)
- [x] Panel del dueño: pagos del mes con mancuerna 3D, socios activos e inactivos, ingresos y vencidas
- [x] Socios: alta, edición, baja y reactivación, búsqueda, filtros, historial de pagos, importar y exportar Excel
- [x] Planes: Diario $10.000, 3 días $30.000, 6 días $50.000
- [x] Al registrar un pago se puede cambiar de plan. El pase Diario vale hasta las 23:59 del día siguiente
- [x] Migración del pase hasta el día siguiente aplicada en Supabase (2026-12-23)
- [x] Todo alta de cliente desde la app cobra el primer pago; para cargar clientes que ya pagaron, importar Excel
- [x] Asistencia: ingreso desde recepción y modo autoservicio, aviso de cuota vencida
- [x] Clases sin cupo por día; el profesor tilda quién asistió. El dueño las edita y da de baja
- [x] Rutinas por cliente con figura 3D simple
- [x] Caja: ingresos y egresos con medio de pago y hora, cierre con conteo
- [x] Reportes del dueño: detalle por mes y semana, asistencia y exportación a Excel
- [x] "Mi cuota" y "Mi rutina" del socio
- [x] Ajustes del dueño: descargar todo en Excel
- [x] Horario del sábado (13 a 22) y enlaces de WhatsApp e Instagram
- [x] Correcciones de la prueba del 2026-12-25 (probadas en local, sin publicar):
  - Anular cobros (recepción los del día, el dueño cualquiera) y no cobrar a quien está al día
  - Meta mensual editable y ocultable desde Ajustes
  - Búsqueda por número "0003", teléfono validado, clases sin repetir, topes en montos y pesos
  - Menú de contacto que se cierra solo, autoservicio que no se cierra con Esc, ajustes de celular
  - Los datos se vuelven a pedir cada minuto

### Responsive
- [x] Barra inferior en celular y tablet; en celular, estilo "Dato destacado"
- [x] Ajustes (engranaje) con rol, animaciones y modo claro/oscuro

## Lo que tenemos que hacer (en este orden)

1. [ ] Probar la app en un celular y una tablet reales
   - Probada el 2026-12-25 en Firefox contra una copia local de la base (todos los roles y ancho de celular)
   - Cuentas y paginación probadas en un Supabase local (2026-12-25); enlaces probados por el usuario
   - El celular y la tablet reales se prueban después del deploy
2. [ ] Supabase: tablas, autenticación por rol y Row Level Security
   - [x] SQL de tablas, operaciones y permisos en `backend/supabase/`, probado en local
   - [x] Proyecto creado en Supabase y SQL aplicado (2026-12-23)
   - [x] Claves en `frontend/.env.local`, cuenta del dueño creada y registro público desactivado
   - [x] Comprobado desde fuera (2026-12-23): sin sesión no se lee ninguna tabla
   - [x] Pantalla de ingreso (DNI y contraseña), sesión abierta y rol según la cuenta, para el personal
   - [x] SQL de las cuentas de socios (`..._cuentas_de_socios.sql`), probado en local
   - [x] Ese SQL aplicado en Supabase (2026-12-23)
   - [x] Socios y cobros conectados a Supabase, con DNI obligatorio (falta probarlo en el proyecto real)
   - [x] Asistencia conectada: autoservicio por DNI, que sigue abierto al recargar y no registra a quien debe
   - [x] `..._autoservicio_no_registra_vencidos.sql` aplicada en Supabase (2026-12-23)
   - [x] Caja y reportes conectados, sin datos inventados; los movimientos se anulan en lugar de borrarse
   - [x] `..._anular_movimientos.sql` aplicada en Supabase (2026-12-25)
   - [x] Clases y rutinas conectadas, sin datos de ejemplo; las clases se editan y se dan de baja
   - [x] `..._clases_con_profesor_escrito.sql` aplicada en Supabase (2026-12-25)
   - [ ] Entrada del socio a su cuota, rutina y clases (hoy su cuenta no tiene acceso)
   - [x] Del autoservicio se sale sin contraseña (decidido el 2026-12-23)
   - [ ] Función para crear cuentas (personal y socios) y restablecer contraseñas
3. [x] Datos de ejemplo quitados: la base real empieza vacía
4. [x] Deploy en Vercel: https://my-gym-prueba.vercel.app (2026-12-25); cada push a `main` se publica solo
   - [x] Probada como dueño en la dirección publicada (2026-12-25), con las otras vistas desde "Ver como"; sus errores ya están corregidos en local
   - [ ] Aplicar `..._anular_cobros_meta_y_validaciones.sql` en Supabase y después publicar (commit y push)
   - [ ] Probar el ingreso real con cuentas de recepción y profesor
   - [ ] Borrar de la base los datos de prueba (nombres con "PRUEBA" y el cierre de caja del 2026-12-25)
   - [ ] Antes de usarla en el gimnasio: el plan gratuito de Vercel no permite uso comercial
5. [ ] PWA instalable

Antes de un deploy o de cambios en la base real hay que pedir confirmación. Las claves van en `frontend/.env.local`.
En Vercel, el directorio raíz del proyecto es `frontend`.

## Decisiones para Supabase (2026-12-23)

- La base arranca vacía; los datos se cargan después desde la app.
- El socio tiene cuenta (la crean recepción o el dueño) y entra con DNI y clave desde su casa, en la PWA:
  ve su cuota y su rutina, y se anota en clases.
- Al llegar al gimnasio marca solo su DNI en la pantalla de recepción: se registra el ingreso, con aviso si debe.
- Todos entran con DNI y contraseña. La sesión queda abierta. Las contraseñas olvidadas las restablece el dueño.
- Cada socio conserva su número de socio y suma el DNI.
- Pantalla de ingreso elegida: partida, con la mancuerna 3D.

## Falta (no bloquea lo anterior)

### Datos reales
- [ ] Cargar la meta mensual desde Ajustes
- [ ] Enlace de la ubicación (el botón está oculto hasta tenerlo)
- [ ] Horario de clases y profesores

### Más adelante
- [ ] Imágenes, GIFs o videos de cada ejercicio
- [ ] Modelos 3D: la mancuerna queda como está; el cuerpo de Rutinas usará un modelo anatómico
  - Modelo: BodyParts3D (CC BY 4.0, con crédito "BodyParts3D, © The Database Center for Life Science"), https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
  - Descartado Z-Anatomy: obliga a compartir el código de la app y desde 2027 no permite uso comercial
  - Estilo elegido (2026-12-22): "liso de estudio" en los tres, el mismo que ya usa la app
  - MCP instalado y conectado (2026-12-22): Blender en `~/Aplicaciones/blender-5.3.1`
  - Primer armado en `../Gym_Modelos/cuerpo.blend` (fuera del repo), agrupado por músculo. Falta: dorsal ancho (no viene en el modelo), aligerar, exportar `.glb` y ponerlo en Rutinas con el crédito
  - Revisar la licencia de cada modelo descargado y optimizar su peso (formato `.glb`)
- [x] Plano de asistencia en 2D con lista de zonas, sin cantidades (distribución inventada: falta la real)
