import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo } from '../../components/estilos'
import { hoy } from '../../lib/fechas'
import { conTransicion } from '../../lib/animaciones'
import { actualizarSocio, importarSocios, useTodosLosSocios } from './almacen'
import AltaCliente from './AltaCliente'
import type { Importacion } from './excel'
import FichaSocio from './FichaSocio'
import FormularioSocio from './FormularioSocio'
import ListaSocios from './ListaSocios'
import DialogoCobro from './DialogoCobro'
import DialogoAnular from '../caja/DialogoAnular'
import type { Rol } from '../navegacion/menu'
import { anularPago, type Pago } from './pagos'

type Abierto =
  | { tipo: 'nuevo' }
  | { tipo: 'editar' }
  | { tipo: 'pago' }
  | { tipo: 'anular'; pago: Pago }
  | { tipo: 'baja' }
  | { tipo: 'importar'; resultado: Importacion }
  | null

const cuantos = (n: number) => (n === 1 ? '1 socio' : `${n} socios`)

function PantallaSocios({ rol }: { rol: Rol }) {
  const socios = useTodosLosSocios()
  const archivo = useRef<HTMLInputElement>(null)
  const [elegido, setElegido] = useState<number | null>(null)
  const [abierto, setAbierto] = useState<Abierto>(null)
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const socio = socios.find((s) => s.numero === elegido)
  const cerrar = () => setAbierto(null)
  const cerrarFicha = () => conTransicion(() => setElegido(null))
  // Un segundo clic sobre el mismo socio cierra su ficha.
  const elegir = (numero: number) => conTransicion(() => setElegido(numero === elegido ? null : numero))

  useEffect(() => {
    // Sin la lista al lado, la ficha se muestra desde arriba.
    if (elegido !== null && window.matchMedia('(max-width: 1023px)').matches) window.scrollTo(0, 0)
  }, [elegido])

  useEffect(() => {
    // Con un diálogo abierto, Esc cierra solo el diálogo.
    if (elegido === null || abierto !== null) return
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') conTransicion(() => setElegido(null))
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [elegido, abierto])

  /** Para las acciones sin formulario: el resultado se ve en el aviso. */
  const enviar = async (accion: () => Promise<string | null>, mensaje: string) => {
    setEnviando(true)
    const fallo = await accion()
    setEnviando(false)
    setAviso(fallo ?? mensaje)
    cerrar()
  }

  const importarFilas = ({ socios: filas }: Importacion) => {
    const existentes = new Set(socios.map((s) => s.numero))
    const nuevos = filas.filter((s) => !existentes.has(s.numero))
    const cambiados = filas.filter((s) => existentes.has(s.numero))
    void enviar(() => importarSocios(nuevos, cambiados), `Importación lista: ${cuantos(filas.length)}.`)
  }

  const importar = async (e: ChangeEvent<HTMLInputElement>) => {
    const elegidoArchivo = e.target.files?.[0]
    e.target.value = ''
    if (!elegidoArchivo) return
    setAviso('')
    try {
      // La librería de Excel se carga solo cuando hace falta.
      const { leerExcel } = await import('./excel')
      setAbierto({ tipo: 'importar', resultado: await leerExcel(elegidoArchivo, socios) })
    } catch (error) {
      const motivo = error instanceof Error && error.message.startsWith('Faltan') ? error.message : 'Comprueba que sea un Excel (.xlsx).'
      setAviso(`No se pudo leer el archivo. ${motivo}`)
    }
  }

  const exportar = async () => {
    try {
      const excel = await import('./excel')
      await excel.exportar(socios)
      setAviso(`Excel exportado con ${cuantos(socios.length)}.`)
    } catch {
      setAviso('No se pudo exportar el Excel. Inténtalo de nuevo.')
    }
  }

  const botonesExcel = (clase: string) => (
    <>
      <button type="button" onClick={() => archivo.current?.click()} className={`${boton} ${clase}`}>
        Importar Excel
      </button>
      <button type="button" onClick={exportar} className={`${boton} ${clase}`}>
        Exportar Excel
      </button>
    </>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <p role="status" className="mr-auto text-sm text-gris">
          {aviso}
        </p>
        <input ref={archivo} type="file" accept=".xlsx" onChange={importar} className="hidden" />
        {botonesExcel('max-lg:hidden')}
        <button type="button" onClick={() => setAbierto({ tipo: 'nuevo' })} className={`${botonRojo} max-lg:flex-1`}>
          Nuevo cliente
        </button>
      </div>

      <div className={`grid items-start gap-5 ${socio ? 'grid-cols-1 lg:grid-cols-[minmax(17rem,2fr)_minmax(0,3fr)]' : 'grid-cols-1'}`}>
        {/* En pantallas chicas la ficha reemplaza a la lista. */}
        <div className={`min-w-0 ${socio ? 'max-lg:hidden' : ''}`}>
          <ListaSocios socios={socios} elegido={socio?.numero ?? null} alElegir={elegir} />
        </div>
        {socio && (
          <FichaSocio
            key={socio.numero}
            socio={socio}
            alPagar={() => setAbierto({ tipo: 'pago' })}
            alEditar={() => setAbierto({ tipo: 'editar' })}
            alCerrar={cerrarFicha}
            esDueno={rol === 'dueno'}
            alAnular={(pago) => setAbierto({ tipo: 'anular', pago })}
            alCambiarBaja={() =>
              socio.baja
                ? void enviar(() => actualizarSocio({ ...socio, baja: undefined }), `${socio.nombre} vuelve a estar activo.`)
                : setAbierto({ tipo: 'baja' })
            }
          />
        )}
      </div>

      {!socio && <div className="flex gap-4 lg:hidden">{botonesExcel('flex-1')}</div>}

      {abierto?.tipo === 'nuevo' && (
        <AltaCliente
          alCerrar={cerrar}
          alCrear={(nuevo, problema) => {
            setElegido(nuevo.numero)
            setAviso(problema ?? `Se creó a ${nuevo.nombre}.`)
            cerrar()
          }}
        />
      )}

      {abierto?.tipo === 'editar' && socio && (
        <FormularioSocio
          socio={socio}
          numero={socio.numero}
          alCerrar={cerrar}
          alGuardar={async (cambiado) => {
            const fallo = await actualizarSocio(cambiado)
            if (fallo) return fallo
            setAviso(`Se guardó a ${cambiado.nombre}.`)
            cerrar()
            return null
          }}
        />
      )}

      {abierto?.tipo === 'pago' && socio && (
        <DialogoCobro
          socio={socio}
          alCerrar={cerrar}
          alCobrado={() => {
            setAviso(`Pago de ${socio.nombre} registrado.`)
            cerrar()
          }}
        />
      )}

      {abierto?.tipo === 'anular' && socio && (
        <DialogoAnular
          concepto={`Cuota · ${socio.nombre}`}
          monto={abierto.pago.monto}
          aclaracion="El vencimiento y el plan vuelven a como estaban antes."
          alAnular={() => anularPago(abierto.pago.id)}
          alCerrar={cerrar}
        />
      )}

      {abierto?.tipo === 'baja' && socio && (
        <Dialogo titulo="Dar de baja" alCerrar={cerrar}>
          <p className="mb-5">{socio.nombre} quedará como inactivo y no aparecerá en asistencia, clases ni rutinas. Sus pagos se conservan y puedes reactivarlo.</p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={cerrar} className={boton}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={enviando}
              onClick={() => void enviar(() => actualizarSocio({ ...socio, baja: hoy() }), `${socio.nombre} quedó inactivo.`)}
              className={botonRojo}
            >
              Dar de baja
            </button>
          </div>
        </Dialogo>
      )}

      {abierto?.tipo === 'importar' && (
        <Dialogo titulo="Importar Excel" alCerrar={cerrar}>
          <p>
            Socios nuevos: <strong>{abierto.resultado.nuevos}</strong>. Socios que se actualizan: <strong>{abierto.resultado.actualizados}</strong>.
          </p>
          {abierto.resultado.errores.length > 0 && (
            <div className="mt-3 text-sm text-alerta">
              <p className="font-bold">Filas que no se importarán: {abierto.resultado.errores.length}</p>
              <ul className="max-h-32 overflow-y-auto">
                {abierto.resultado.errores.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-5 flex justify-end gap-3">
            <button type="button" onClick={cerrar} className={boton}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={enviando || abierto.resultado.socios.length === 0}
              onClick={() => importarFilas(abierto.resultado)}
              className={botonRojo}
            >
              Importar
            </button>
          </div>
        </Dialogo>
      )}
    </div>
  )
}

export default PantallaSocios
