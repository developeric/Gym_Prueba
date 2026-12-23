# Diseño — dirección "Estudio"

Premium, claro y espacioso: blanco, grises y rojo, con modelos 3D que se pueden girar.

## Colores (definidos en `frontend/src/index.css`)

| Token | Valor | Uso |
|---|---|---|
| `rojo` | `#c8102e` | Sección activa, avance, alertas |
| `tinta` | `#1a1b1e` | Texto y vista activa |
| `gris` | `#55585f` | Texto secundario |
| `linea` | `#e4e5e8` | Separadores y pistas |
| `fondo` | `#f4f4f5` | Fondo de la app |

Las superficies (`superficie`) y el menú (`menu`) son blancos.

### Modo oscuro "Negro profundo"

Mismos tokens con otros valores: fondo `#08080a`, menú `#101012`, superficie `#151518`, línea `#2a2b30`, texto `#f1f1f3`, gris `#9b9da4`. El rojo (`#d51f3a`) solo en la sección activa, el avance y las alertas (`alerta` `#ff5c72` para texto).

Usar siempre los tokens (`bg-superficie`, `text-alerta`), nunca `bg-white` ni colores fijos.

## Tipografía

Manrope (servida desde la app). Títulos y cifras en 800; texto en 400–500.

## Forma

- Menú lateral blanco de 240px; sección activa en rojo lleno.
- Superficies `rounded-2xl` / `rounded-3xl`, sin bordes. Sombra solo en la pieza destacada.
- Componentes compartidos: `Panel`, `Lista`, `Indicadores`, `IconoSeccion`.
- Iconos SVG propios, trazo 1.8.
- Nada de `<select>` del navegador: usar `Desplegable`.
- Menús desplegables: lo que está bajo el cursor se oscurece (`resalte`) y entran y salen con fundido (clase `menu-plegable` para los que no son `Desplegable`).
- Ventanas (`Dialogo`): fondo gris (`modal`) con campos blancos; en modo oscuro, campos negros.
- Mientras algo carga: `Cargando` (mancuerna que sube y baja).

## Movimiento (`frontend/src/animaciones.css`)

Elegante y rápido (0,2 a 0,4 s), con desenfoque y fundido.

- Cambios de sección, rol y modo: `conTransicion` de `frontend/src/lib/animaciones.ts`.
- Bloques y filas en cascada: clases `entrada` y `entrada-filas`; usarlas en cada vista nueva.
- Todo se apaga con el botón "Animaciones" (arranca apagado si Windows pide reducir movimiento).

## 3D

- Una pieza protagonista por pantalla, solo en panel, asistencia (plano) y rutinas (cuerpo).
- Materiales: acero, goma y rojo. Se gira con el ratón o las flechas; respeta "reducir movimiento".
- Cargar siempre con `React.lazy` (three.js es pesado). Caja y tablas, sin 3D.

## Ingreso

Pantalla partida: la mancuerna 3D a un lado y el formulario al otro; en el celular la mancuerna va arriba.

## Encabezado

Título y fecha a la izquierda; arriba a la derecha, el engranaje de Ajustes (usuario, animaciones y cerrar sesión) y el modo claro/oscuro.

## Pantallas chicas

- Desde 1024 px: menú lateral. Por debajo (tablet y celular): barra inferior.
- Celular (menos de 640 px), estilo "Dato destacado": la cifra principal en grande y el resto en fichas que se deslizan de costado. Sin la mancuerna 3D.
- En celular y tablet la ficha del cliente reemplaza a la lista.
