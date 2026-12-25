# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Cuatro roles, cada uno con una vista distinta:

- **Dueño**: acceso completo al negocio; arranca en el panel general.
- **Recepción**: atiende el mostrador, registra ingresos y cobros.
- **Profesores / empleados**: clases, turnos y rutinas.
- **Socio (cliente)**: consulta lo propio (cuota, clases, rutina).

## Product Purpose

Aplicación para administrar un gimnasio: socios y cuotas, asistencia, clases y rutinas, caja y reportes. Lo primero que se quiere ver al abrirla es un panel general.

## Operating Context

Se usa tanto en el mostrador (rápido, con interrupciones) como en tareas de administración más largas y detalladas. La primera etapa es de escritorio; después responsive y por último Supabase, Vercel y PWA instalable.

## Capabilities and Constraints

- React 19, TypeScript, Vite, Tailwind CSS 4.
- El backend es Supabase (base de datos y autenticación); el frontend está publicado en Vercel.
- Interfaz en español.
- Planes: Diario $10.000 (pase hasta las 23:59 del día siguiente al pago), 3 días por semana $30.000 y 6 días $50.000 (cuota mensual).
- Horario: lunes a sábado; el sábado de 13 a 22.
- Recepción y dueño dan de alta clientes (nombre, DNI, teléfono y plan) y cobran el primer pago.
- Solo se cobra a quien está vencido o vence en 7 días o menos; un pase vigente se puede pasar a un plan mensual.
- Un cobro mal hecho se anula (queda registrado): recepción los del día, el dueño cualquiera; siempre el último de cada socio.
- La meta mensual la define el dueño en Ajustes, y decide si se muestra.
- Sin decidir: qué puede ver cada rol en detalle.

## Brand Commitments

No hay nombre, logo ni colores definidos; se proponen en el diseño.

## Evidence on Hand

La app no trae datos de ejemplo: lo que se ve es lo cargado en Supabase. No se inventan cifras ni datos del gimnasio.
