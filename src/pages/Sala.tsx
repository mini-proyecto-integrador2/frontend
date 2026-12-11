import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Boton, { BotonEnlace } from '../components/Boton'
import BotonCopiarId from '../components/BotonCopiarId'
import Carga from '../components/Carga'
import Mensaje from '../components/Mensaje'
import Chat from '../components/sala/Chat'
import Dialogo from '../components/sala/Dialogo'
import EditarSala from '../components/sala/EditarSala'
import EstadoConexion from '../components/sala/EstadoConexion'
import Participantes from '../components/sala/Participantes'
import { useHistorial } from '../hooks/useHistorial'
import { useSalaTiempoReal } from '../hooks/useSalaTiempoReal'
import { useVideollamada } from '../hooks/useVideoLLamada' // <-- IMPORT DEL HOOK
import { CuadriculaVideos } from '../components/sala/CuadriculaVideos'
import { ControlLlamada } from '../components/sala/ControlLlamada'
import {
  IconoCamara,
  IconoCamaraApagada,
  IconoMicrofono,
  IconoMicrofonoApagado,
  IconoPantalla,
  IconoPantallaApagada,
  IconoSalir,
} from '../components/sala/IconosControl'
import type { Participante } from '../components/sala/CuadriculaVideos'
import { eliminarSala, ErrorApi, unirseASala } from '../services/api'
import type { Sala as TipoSala } from '../services/api'
import { auth } from '../services/firebase'

export default function Sala() {
  const { id = '' } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [sala, setSala] = useState<TipoSala | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [editando, setEditando] = useState(false)
  const [confirmarEliminar, setConfirmarEliminar] = useState(false)
  const [eliminando, setEliminando] = useState(false)
  const [errorEliminar, setErrorEliminar] = useState('')
  const [anuncioControl, setAnuncioControl] = useState('') // «Micrófono apagado», para lectores de pantalla
  const [salaEliminada, setSalaEliminada] = useState(false)
  const [verBienvenida, setVerBienvenida] = useState(true) // «Sala creada» / «Te uniste» se ocultan solos
  const miUid = auth.currentUser?.uid

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setSala(await unirseASala(id))
    } catch (e) {
      setError(
        e instanceof ErrorApi && e.status === 404
          ? 'No encontramos esa sala. Revisa el ID e inténtalo de nuevo.'
          : 'No pudimos abrir la sala. Revisa tu conexión e inténtalo de nuevo.',
      )
    } finally {
      setCargando(false)
    }
  }, [id])

  useEffect(() => {
    void cargar()
  }, [cargar])

  useEffect(() => {
    const t = setTimeout(() => setVerBienvenida(false), 6000)
    return () => clearTimeout(t)
  }, [])

  const tiempoReal = useSalaTiempoReal(sala?.id ?? null, {
    onSalaActualizada: (nueva) => {
      setSala((actual) => (actual ? { ...actual, nombre: nueva.nombre } : actual))
      setAviso(`El anfitrión cambió el nombre de la sala a «${nueva.nombre}».`)
    },
    onSalaEliminada: () => setSalaEliminada(true),
  })
  
  const historial = useHistorial(sala?.id ?? null, tiempoReal.agregarMensajes)
  
  // --- VIDEOLLAMADA ---
  const video = useVideollamada(tiempoReal.socketRef, tiempoReal.estado === 'conectado')

  // Cambiar micrófono/cámara y avisar el nuevo estado al lector de pantalla.
  function alternarMicrofono() {
    const quedaEncendido = !video.microfonoActivo
    video.alternarMicrofono()
    setAnuncioControl(`Micrófono ${quedaEncendido ? 'encendido' : 'apagado'}`)
  }
  function alternarCamara() {
    const quedaEncendida = !video.camaraActiva
    video.alternarCamara()
    setAnuncioControl(`Cámara ${quedaEncendida ? 'encendida' : 'apagada'}`)
  }

  async function eliminar() {
    if (!sala) return
    setEliminando(true)
    setErrorEliminar('')
    try {
      await eliminarSala(sala.id)
      await tiempoReal.avisar('sala:eliminada')
      await tiempoReal.salir()
      navigate('/panel', { state: { salaEliminada: sala.nombre } })
    } catch (e) {
      setErrorEliminar(
        e instanceof ErrorApi && e.status === 403
          ? 'Solo el anfitrión de la sala puede eliminarla.'
          : 'No pudimos eliminar la sala. Revisa tu conexión e inténtalo de nuevo.',
      )
      setEliminando(false)
    }
  }

  async function salir() {
    await tiempoReal.salir()
    navigate('/panel')
  }

  if (cargando) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-10">
        <Carga texto="Abriendo la sala..." className="justify-center" />
      </section>
    )
  }

  if (error || !sala) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-10">
        <div className="flex flex-col gap-4 rounded-xl border border-borde bg-white p-6 sm:p-8">
          <Mensaje tipo="error">{error || 'No pudimos abrir la sala.'}</Mensaje>
          <Boton type="button" onClick={() => void cargar()}>Reintentar</Boton>
          <BotonEnlace to="/panel" tipo="secundario">Volver al panel</BotonEnlace>
        </div>
      </section>
    )
  }

  const esAnfitrion = sala.esCreador !== false

  const participantesVideo: Participante[] = [
    ...(video.local
      ? [
          {
            id: 'local',
            nombre: 'Tú',
            // Mientras presento, mi recuadro muestra lo que comparto.
            stream: video.pantallaStream ?? video.local,
            camara: video.pantallaStream ? true : video.camaraActiva,
            microfono: video.microfonoActivo,
            local: true,
          },
        ]
      : []),
    ...video.remotos.map((r) => ({
      id: r.id,
      nombre: r.usuario.username,
      stream: r.stream,
      // Quien presenta siempre muestra video (aunque su cámara esté apagada).
      camara: r.camara || r.id === video.presentador?.id,
      microfono: r.microfono,
    })),
  ]

  const yoPresento = video.pantallaStream !== null
  const principalId = yoPresento ? 'local' : (video.presentador?.id ?? null)
  const otroPresenta = !yoPresento && video.presentador !== null

  if (editando) {
    return (
      <section className="w-full px-4 py-10">
        <EditarSala
          sala={sala}
          onCancelar={() => setEditando(false)}
          onGuardada={(nueva) => {
            setSala((actual) => (actual ? { ...actual, nombre: nueva.nombre } : actual))
            setEditando(false)
            setAviso('Cambios guardados. Todos ven el nuevo nombre.')
            void tiempoReal.avisar('sala:actualizada')
          }}
        />
      </section>
    )
  }

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:py-10">
      {verBienvenida && state?.recienCreada && (
        <Mensaje tipo="exito">Sala creada. Comparte el ID con tus compañeros para que se unan.</Mensaje>
      )}
      {verBienvenida && state?.recienUnido && (
        <Mensaje tipo="exito">Te uniste a la sala. Ya puedes chatear con el grupo.</Mensaje>
      )}
      {tiempoReal.estado === 'reconectando' && (
        <div role="status" className="rounded-lg border border-advertencia bg-[#FFFBEB] px-4 py-3 text-texto">
          Se perdió la conexión. Estamos reconectándote a la sala…
        </div>
      )}
      {tiempoReal.estado === 'error' && <Mensaje tipo="error">{tiempoReal.errorConexion}</Mensaje>}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-texto sm:text-3xl">{sala.nombre}</h1>
            <EstadoConexion estado={tiempoReal.estado} />
          </div>
          <p className="mt-1 text-sm text-texto-secundario">
            ID: {sala.id} ·{' '}
            {esAnfitrion ? 'Eres el anfitrión' : `Te uniste como invitado · Anfitrión: ${sala.anfitrion.username}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonCopiarId id={sala.id} onCopiado={() => setAviso('ID copiado al portapapeles.')} />
          {esAnfitrion && (
            <>
              <Boton type="button" tipo="secundario" onClick={() => setEditando(true)}>Editar sala</Boton>
              <Boton
                type="button"
                tipo="secundario"
                className="border-error! text-error! hover:bg-error-fondo!"
                onClick={() => {
                  setErrorEliminar('')
                  setConfirmarEliminar(true)
                }}
              >
                Eliminar sala
              </Boton>
            </>
          )}
          <Boton type="button" tipo="secundario" onClick={() => void salir()}>
            Volver al panel
          </Boton>
        </div>
      </div>
      <div role="status" aria-live="polite">
        {aviso && <Mensaje tipo="exito">{aviso}</Mensaje>}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Izquierda: videollamada */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <div role="status" aria-live="polite" className="sr-only">{video.anuncio}</div>
          <div role="status" aria-live="polite" className="sr-only">{anuncioControl}</div>

          {video.estado === 'inactiva' && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-borde bg-white p-8">
              {video.error && <Mensaje tipo="error">{video.error}</Mensaje>}
              <Boton type="button" disabled={tiempoReal.estado !== 'conectado'} onClick={() => void video.unirse()}>
                Unirse a la videollamada
              </Boton>
            </div>
          )}

          {(video.estado === 'pidiendo-permisos' || video.estado === 'conectando') && (
            <div className="rounded-xl border border-borde bg-white p-8">
              <Carga texto="Conectando a la videollamada…" className="justify-center" />
            </div>
          )}

          {video.estado === 'error' && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-borde bg-white p-8">
              <Mensaje tipo="error">{video.error}</Mensaje>
              <Boton type="button" onClick={() => void video.unirse()}>Reintentar</Boton>
            </div>
          )}

          {video.estado === 'en-llamada' && (
            <div className="flex flex-col gap-3">
              {video.error && (
                <div role="status" className="rounded-lg border border-advertencia bg-[#FFFBEB] px-4 py-3 text-texto">
                  {video.error}
                </div>
              )}
              {(yoPresento || video.presentador) && (
                <div className="flex items-center gap-2 rounded-lg border-2 border-primario bg-[#EFF6FF] px-4 py-3 font-semibold text-primario-oscuro">
                  <IconoPantalla tamano={20} />
                  <span>
                    {yoPresento ? 'Estás presentando tu pantalla. Pulsa Esc para dejar de presentar.' : `${video.presentador?.nombre} está presentando`}
                  </span>
                </div>
              )}
              {video.errorPantalla && <Mensaje tipo="error">{video.errorPantalla}</Mensaje>}
              {participantesVideo.length === 0 ? (
                <p className="rounded-xl border border-borde bg-white p-8 text-center text-texto-secundario">
                  Aún no hay nadie en la videollamada. Comparte el ID de la sala para que tus compañeros se unan.
                </p>
              ) : (
                <CuadriculaVideos participantes={participantesVideo} principalId={principalId} />
              )}
              <div className="flex flex-wrap items-stretch justify-center gap-x-4 gap-y-3">
                <div role="group" aria-label="Controles de la videollamada" className="flex flex-wrap justify-center gap-2">
                  <ControlLlamada
                    icono={video.microfonoActivo ? <IconoMicrofono /> : <IconoMicrofonoApagado />}
                    etiqueta={video.microfonoActivo ? 'Silenciar micrófono' : 'Activar micrófono'}
                    estado={video.microfonoActivo ? 'activo' : 'apagado'}
                    title={video.microfonoActivo ? 'Silenciar micrófono' : 'Activar micrófono'}
                    aria-label={video.microfonoActivo ? 'Silenciar micrófono. El micrófono está encendido' : 'Activar micrófono. El micrófono está apagado'}
                    disabled={!video.local?.getAudioTracks().length}
                    onClick={alternarMicrofono}
                  />
                  <ControlLlamada
                    icono={video.camaraActiva ? <IconoCamara /> : <IconoCamaraApagada />}
                    etiqueta={video.camaraActiva ? 'Apagar cámara' : 'Encender cámara'}
                    estado={video.camaraActiva ? 'activo' : 'apagado'}
                    title={video.camaraActiva ? 'Apagar cámara' : 'Encender cámara'}
                    aria-label={video.camaraActiva ? 'Apagar cámara. La cámara está encendida' : 'Encender cámara. La cámara está apagada'}
                    disabled={!video.local?.getVideoTracks().length}
                    onClick={alternarCamara}
                  />
                  {video.pantallaSoportada && (
                    <ControlLlamada
                      icono={yoPresento ? <IconoPantallaApagada /> : <IconoPantalla />}
                      etiqueta={yoPresento ? 'Dejar de compartir' : 'Compartir pantalla'}
                      estado={yoPresento ? 'presentando' : 'activo'}
                      title={otroPresenta ? `${video.presentador?.nombre} está presentando` : yoPresento ? 'Dejar de compartir pantalla' : 'Compartir pantalla'}
                      aria-label={
                        yoPresento
                          ? 'Dejar de compartir pantalla. Estás presentando'
                          : otroPresenta
                            ? `Compartir pantalla no disponible. ${video.presentador?.nombre} está presentando`
                            : 'Compartir pantalla. Nadie está presentando'
                      }
                      disabled={otroPresenta}
                      onClick={() => (yoPresento ? video.detenerPantalla() : void video.iniciarPantalla())}
                    />
                  )}
                </div>
                {/* «Salir» va aparte y en rojo para no confundirlo con los controles de audio y video. */}
                <div className="flex w-full items-center justify-center border-t border-borde pt-3 sm:w-auto sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <Boton type="button" tipo="peligro" className="gap-2" onClick={() => void video.salir()}>
                    <IconoSalir />
                    Salir de la videollamada
                  </Boton>
                </div>
              </div>
              {!video.pantallaSoportada && (
                <p className="text-center text-sm text-texto-secundario">Tu navegador no permite compartir pantalla.</p>
              )}
            </div>
          )}
        </div>

        {/* Derecha: chat */}
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Chat
            mensajes={tiempoReal.mensajes}
            miUid={miUid}
            estado={tiempoReal.estado}
            onEnviar={tiempoReal.enviar}
            cargando={historial.cargando}
            encabezadoLista={
              <>
                {historial.cargando && <Carga texto="Cargando mensajes anteriores…" className="m-auto" />}
                {!historial.cargando && historial.error && (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <p role="alert" className="text-sm text-error">⚠ {historial.error}</p>
                    <Boton type="button" tipo="secundario" onClick={() => void historial.cargar()}>Reintentar</Boton>
                  </div>
                )}
                {!historial.cargando && historial.hayMas && (
                  <div className="flex justify-center">
                    <Boton type="button" tipo="secundario" disabled={historial.cargandoAnteriores} onClick={() => void historial.cargarAnteriores()}>
                      {historial.cargandoAnteriores ? 'Cargando…' : 'Ver mensajes anteriores'}
                    </Boton>
                  </div>
                )}
              </>
            }
          />
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <Participantes participantes={tiempoReal.participantes} anfitrionUid={sala.anfitrion.uid} miUid={miUid} />
        </div>
      </div>

      {confirmarEliminar && (
        <Dialogo
          titulo={`¿Eliminar la sala «${sala.nombre}»?`}
          onCerrar={eliminando ? undefined : () => setConfirmarEliminar(false)}
          acciones={
            <>
              <Boton type="button" tipo="secundario" disabled={eliminando} onClick={() => setConfirmarEliminar(false)}>
                Cancelar
              </Boton>
              <Boton type="button" tipo="peligro" disabled={eliminando} onClick={() => void eliminar()}>
                {eliminando ? 'Eliminando…' : 'Eliminar sala'}
              </Boton>
            </>
          }
        >
          <p>Se borrarán la sala y todos sus mensajes, y los participantes conectados saldrán de ella. Esta acción no se puede deshacer.</p>
          {errorEliminar && <div className="mt-3"><Mensaje tipo="error">{errorEliminar}</Mensaje></div>}
        </Dialogo>
      )}

      {salaEliminada && (
        <Dialogo
          titulo="La sala fue eliminada"
          acciones={<BotonEnlace to="/panel">Volver al panel</BotonEnlace>}
        >
          <p>El anfitrión eliminó esta sala. Ya no puedes enviar mensajes aquí.</p>
        </Dialogo>
      )}
    </section>
  )
}