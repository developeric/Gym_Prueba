const hasta = (n: number) => Array.from({ length: n }, (_, i) => i)

/** Dibujo de las máquinas, en las mismas coordenadas que las zonas. */
function Equipos() {
  return (
    <g aria-hidden="true" className="pointer-events-none fill-none stroke-gris" strokeWidth="1.5">
      {/* Cintas */}
      {hasta(6).map((i) => (
        <g key={i}>
          <rect x={36 + i * 38} y={36} width={20} height={48} rx={3} />
          <rect x={40 + i * 38} y={39} width={12} height={8} className="fill-gris" />
        </g>
      ))}
      {/* Máquinas */}
      {hasta(8).map((i) => (
        <g key={i} transform={`translate(${288 + (i % 4) * 48} ${38 + Math.floor(i / 4) * 62})`}>
          <rect width={30} height={34} rx={5} />
          <circle cx={15} cy={17} r={6} />
        </g>
      ))}
      {/* Bancos con barra */}
      {hasta(3).map((i) => (
        <g key={i} transform={`translate(${50 + i * 76} 180)`}>
          <rect width={18} height={56} />
          <path d="M-20 10h58" />
          <rect x={-24} width={6} height={20} className="fill-gris" />
          <rect x={36} width={6} height={20} className="fill-gris" />
        </g>
      ))}
      {/* Mancuernas */}
      <rect x={36} y={282} width={220} height={14} />
      {hasta(10).map((i) => (
        <circle key={i} cx={47 + i * 22} cy={289} r={5} className="fill-gris" />
      ))}
      {/* Sala de clases */}
      {hasta(12).map((i) => (
        <rect key={i} x={496 + (i % 3) * 40} y={36 + Math.floor(i / 3) * 36} width={26} height={24} rx={3} />
      ))}
      {/* Estiramiento, mostrador y casilleros */}
      {hasta(3).map((i) => (
        <rect key={i} x={288 + i * 34} y={222} width={24} height={50} rx={8} />
      ))}
      <rect x={415} y={222} width={70} height={22} rx={4} />
      {hasta(4).map((i) => (
        <rect key={i} x={512 + i * 26} y={214} width={20} height={26} />
      ))}
    </g>
  )
}

export default Equipos
