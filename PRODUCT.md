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
- Todavía no hay backend: los datos son de prueba y van separados de los componentes.
- Interfaz en español.
- Planes: Diario $10.000 (pase por el día), 3 días por semana $30.000 y 6 días $50.000 (cuota mensual).
- Horario: lunes a sábado; el sábado solo a la tarde.
- Recepción y dueño dan de alta clientes (nombre, teléfono y plan).
- Sin decidir: meta mensual de cobros y qué puede ver cada rol en detalle.

## Brand Commitments

No hay nombre, logo ni colores definidos; se proponen en el diseño.

## Evidence on Hand

No hay datos reales del gimnasio. Todo lo que se muestre es de ejemplo y no debe presentarse como real.
