const tamanos = { chico: 'size-11', mediano: 'size-19 text-2xl', grande: 'size-24 text-3xl' }

function Avatar({ nombre, tamano }: { nombre: string; tamano: keyof typeof tamanos }) {
  const iniciales = nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('')

  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-linea font-extrabold ${tamanos[tamano]}`}>
      {iniciales}
    </span>
  )
}

export default Avatar
