import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Boton, { BotonEnlace } from '../components/Boton'
import Carga from '../components/Carga'
import Mensaje from '../components/Mensaje'
import Chat from '../components/sala/Chat'
import ChipId from '../components/sala/ChipId'
import MenuOpcionesSala from '../components/sala/MenuOpcionesSala'
import PanelLateral from '../components/sala/PanelLateral'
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

  // Los avisos (ID copiado, nombre cambiado…) salen flotando y se apagan solos, para no empujar el contenido.
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(''), 5000)
    return () => clearTimeout(t)
  }, [aviso])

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

  const mensajeEmergente =
    aviso ||
    (verBienvenida && state?.recienCreada ? 'Sala creada. Comparte el ID con tus compañeros para que se unan.' : '') ||
    (verBienvenida && state?.recienUnido ? 'Te uniste a la sala. Ya puedes chatear con el grupo.' : '')
  const soloYo = participantesVideo.length === 1 && participantesVideo[0].local === true && !yoPresento && !video.presentador

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 lg:h-[calc(100dvh-11rem)] lg:min-h-[34rem]">
      {tiempoReal.estado === 'reconectando' && (
        <div role="status" className="shrink-0 rounded-lg border border-advertencia bg-[#FFFBEB] px-4 py-3 text-texto">
          Se perdió la conexión. Estamos reconectándote a la sala…
        </div>
      )}
      {tiempoReal.estado === 'error' && <Mensaje tipo="error">{tiempoReal.errorConexion}</Mensaje>}

      {/* Barra de la sala: todo lo de la sala en una sola línea y ordenado. */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={() => void salir()}
          aria-label="Volver al panel"
          title="Volver al panel"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-borde bg-fondo text-texto hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro focus-visible:ring-offset-2"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <h1 title={sala.nombre} className="min-w-0 max-w-[14rem] truncate text-2xl font-bold text-texto sm:max-w-md">
          {sala.nombre}
        </h1>
        <EstadoConexion estado={tiempoReal.estado} />
        <ChipId id={sala.id} onCopiado={() => setAviso('ID copiado al portapapeles.')} />
        {!esAnfitrion && (
          <span className="hidden text-base text-texto-secundario xl:inline">Anfitrión: {sala.anfitrion.username}</span>
        )}
        {esAnfitrion && (
          <div className="ml-auto">
            <MenuOpcionesSala
              onEditar={() => setEditando(true)}
              onEliminar={() => {
                setErrorEliminar('')
                setConfirmarEliminar(true)
              }}
            />
          </div>
        )}
      </div>

      {/* Avisos flotantes (no empujan el contenido). */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-24 z-40 flex justify-center px-4">
        {mensajeEmergente && (
          <div className="pointer-events-auto max-w-md shadow-lg">
            <Mensaje tipo="exito">{mensajeEmergente}</Mensaje>
          </div>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Izquierda: videollamada, con sus controles flotando encima */}
        <div className="relative flex min-h-[26rem] min-w-0 flex-col overflow-hidden rounded-xl border border-borde bg-superficie lg:min-h-0">
          <div role="status" aria-live="polite" className="sr-only">{video.anuncio}</div>
          <div role="status" aria-live="polite" className="sr-only">{anuncioControl}</div>

          {video.estado === 'inactiva' && (
            <div className="m-auto flex max-w-md flex-col items-center gap-3 p-6 text-center">
              {video.error && <Mensaje tipo="error">{video.error}</Mensaje>}
              <p className="text-base text-texto-secundario">Entra a la videollamada para ver y escuchar a tu grupo.</p>
              <Boton type="button" disabled={tiempoReal.estado !== 'conectado'} onClick={() => void video.unirse()}>
                Unirse a la videollamada
              </Boton>
            </div>
          )}

          {(video.estado === 'pidiendo-permisos' || video.estado === 'conectando') && (
            <div className="m-auto p-6">
              <Carga texto="Conectando a la videollamada…" className="justify-center" />
            </div>
          )}

          {video.estado === 'error' && (
            <div className="m-auto flex max-w-md flex-col items-center gap-3 p-6">
              <Mensaje tipo="error">{video.error}</Mensaje>
              <Boton type="button" onClick={() => void video.unirse()}>Reintentar</Boton>
            </div>
          )}

          {video.estado === 'en-llamada' && (
            <>
              {/* Avisos sobre el video */}
              <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col items-center gap-2">
                {video.error && (
                  <div role="status" className="pointer-events-auto rounded-lg border border-advertencia bg-[#FFFBEB] px-4 py-2 text-texto">
                    {video.error}
                  </div>
                )}
                {(yoPresento || video.presentador) && (
                  <div className="pointer-events-auto flex items-center gap-2 rounded-lg border-2 border-primario bg-[#EFF6FF] px-4 py-2 font-semibold text-primario-oscuro">
                    <IconoPantalla tamano={20} />
                    <span>
                      {yoPresento ? 'Estás presentando tu pantalla. Pulsa Esc para dejar de presentar.' : `${video.presentador?.nombre} está presentando`}
                    </span>
                  </div>
                )}
                {video.errorPantalla && (
                  <div className="pointer-events-auto">
                    <Mensaje tipo="error">{video.errorPantalla}</Mensaje>
                  </div>
                )}
                {soloYo && (
                  <p className="rounded-full border border-borde bg-fondo px-4 py-1.5 text-center text-base text-texto-secundario">
                    Estás solo por ahora. Comparte el ID de la sala para que tus compañeros se unan.
                  </p>
                )}
              </div>

              <div className={`min-h-0 flex-1 overflow-y-auto px-3 pb-2 ${soloYo || video.error || video.errorPantalla || yoPresento || video.presentador ? "pt-14" : "pt-3"}`}>
                {participantesVideo.length === 0 ? (
                  <p className="rounded-xl border border-borde bg-white p-8 text-center text-texto-secundario">
                    Aún no hay nadie en la videollamada. Comparte el ID de la sala para que tus compañeros se unan.
                  </p>
                ) : (
                  <CuadriculaVideos participantes={participantesVideo} principalId={principalId} avisoSolo={false} />
                )}
              </div>

              {/* Controles flotando sobre la llamada. «Salir» va aparte y en rojo para no confundirlo con audio y video. */}
              <div
                role="group"
                aria-label="Controles de la videollamada"
                className="relative z-10 mx-auto mb-3 mt-1 flex w-fit max-w-[calc(100%-1.5rem)] shrink-0 flex-wrap items-center justify-center gap-2 rounded-2xl border border-borde bg-fondo p-2 shadow-lg"
              >
                <ControlLlamada
                  icono={video.microfonoActivo ? <IconoMicrofono /> : <IconoMicrofonoApagado />}
                  etiqueta={video.microfonoActivo ? 'Silenciar micrófono' : 'Activar micrófono'}
                  corta={video.microfonoActivo ? 'Silenciar' : 'Activar'}
                  estado={video.microfonoActivo ? 'activo' : 'apagado'}
                  title={video.microfonoActivo ? 'Silenciar micrófono' : 'Activar micrófono'}
                  aria-label={video.microfonoActivo ? 'Silenciar micrófono. El micrófono está encendido' : 'Activar micrófono. El micrófono está apagado'}
                  disabled={!video.local?.getAudioTracks().length}
                  onClick={alternarMicrofono}
                />
                <ControlLlamada
                  icono={video.camaraActiva ? <IconoCamara /> : <IconoCamaraApagada />}
                  etiqueta={video.camaraActiva ? 'Apagar cámara' : 'Encender cámara'}
                  corta={video.camaraActiva ? 'Apagar' : 'Encender'}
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
                    corta={yoPresento ? 'Detener' : 'Compartir'}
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
                <span aria-hidden="true" className="mx-1 hidden h-8 w-px bg-borde sm:block" />
                <Boton
                  type="button"
                  tipo="peligro"
                  className="min-h-11 gap-2 px-3 py-2"
                  title="Salir de la videollamada"
                  aria-label="Salir de la videollamada"
                  onClick={() => void video.salir()}
                >
                  <IconoSalir />
                  <span className="hidden sm:inline">Salir</span>
                </Boton>
              </div>
              {!video.pantallaSoportada && (
                <p className="sr-only">Tu navegador no permite compartir pantalla.</p>
              )}
            </>
          )}
        </div>

        {/* Derecha: chat y participantes en pestañas */}
        <div className="flex h-[28rem] min-h-0 min-w-0 flex-col lg:h-auto">
          <PanelLateral
            totalParticipantes={tiempoReal.participantes.length}
            totalMensajes={tiempoReal.mensajes.length}
            chat={
              <Chat
                incrustado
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
            }
            participantes={
              <Participantes incrustado participantes={tiempoReal.participantes} anfitrionUid={sala.anfitrion.uid} miUid={miUid} />
            }
          />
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