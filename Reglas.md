# Reglas

## Orden de las etapas

1. Diseño funcional (escritorio).
2. Responsive.
3. Deploy: Supabase + Vercel, junto con la PWA instalable.

No adelantar una etapa sin que se pida. Mientras tanto, evitar anchos fijos que compliquen el responsive.

## Código

- TypeScript sin `any`.
- Componentes funcionales, uno por archivo, en `PascalCase`.
- La app va en `frontend/` y lo de Supabase en `backend/`.
- Organizar por módulo: `frontend/src/features/<modulo>/`; lo compartido en `frontend/src/components/` y `frontend/src/lib/`.
- Estilos con clases de Tailwind; CSS propio solo si no hay alternativa.
- Los datos de prueba van separados de los componentes, para reemplazarlos luego por Supabase.

## Idioma

- Interfaz, documentación y respuestas en español.

## Seguridad

- Las claves van en `frontend/.env.local` y nunca se suben al repo.
- En el frontend solo la clave pública (anon/publishable) de Supabase, nunca la `service_role`.
- Todas las tablas con Row Level Security activado.

## Trabajo

- Antes de escribir código, hacer siempre como mínimo 3 preguntas.
- Para cada vista nueva, mostrar antes entre 3 y 5 opciones visuales y esperar la elección.
- Antes de dar algo por terminado: `npm run build` y `npm run lint` sin errores.
- Pedir confirmación antes de un deploy o de cambios en la base real.
- Actualizar `Estado.md` al terminar cada tarea.
