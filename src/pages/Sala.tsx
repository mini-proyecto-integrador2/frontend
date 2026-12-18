import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Boton, { BotonEnlace } from '../components/Boton'
import Carga from '../components/Carga'
import Mensaje from '../components/Mensaje'
import Chat from '../components/sala/Chat'
import ChipId from '../components/sala/ChipId'
import MenuOpcionesSala from '../components/sala/MenuOpcionesSala'
import PanelLateral from '../components/sala/PanelLateral'
import type { Pestana } from '../components/sala/PanelLateral'
import Dialogo from '../components/sala/Dialogo'
import EditarSala from '../components/sala/EditarSala'
import EstadoConexion from '../components/sala/EstadoConexion'
import Participantes from '../components/sala/Participantes'
import { useHistorial } from '../hooks/useHistorial'
import { useLlamada } from '../context/LlamadaContexto'
import { useSalaTiempoReal } from '../hooks/useSalaTiempoReal'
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
  IconoChat,
  IconoPersonas,
  IconoAmpliar,
  IconoReducir,
} from '../components/sala/IconosControl'
import { participantesDeLlamada } from '../components/sala/participantesLlamada'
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
  const [chatGrande, setChatGrande] = useState(false) // antes de la llamada: chat en recuadro mediano o a pantalla completa
  const [verPersonas, setVerPersonas] = useState(false) // antes de la llamada: lista de participantes oculta o visible
  const [panel, setPanel] = useState<Pestana | null>('chat')
  // Sprint 6: videollamada a pantalla completa (API Fullscreen). Va el video con su panel de chat y personas.
  const escenarioRef = useRef<HTMLDivElement>(null)
  const [pantallaCompleta, setPantallaCompleta] = useState(false)
  const puedePantallaCompleta = typeof document !== 'undefined' && document.fullscreenEnabled === true
  useEffect(() => {
    const cambio = () => setPantallaCompleta(document.fullscreenElement !== null && document.fullscreenElement === escenarioRef.current)
    document.addEventListener('fullscreenchange', cambio)
    return () => document.removeEventListener('fullscreenchange', cambio)
  }, [])
  function alternarPantallaCompleta() {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    else void escenarioRef.current?.requestFullscreen().catch(() => undefined)
  } // en la llamada: panel lateral abierto (chat o personas) o cerrado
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

  // Sprint 6: la conexión y la videollamada vienen del proveedor global (siguen vivas en la mini ventana).
  const {
    salaActiva,
    tiempoReal: tiempoRealGlobal,
    video: videoGlobal,
    abrirSala,
    soltarSala,
    terminar,
    fijadoId: fijadoPedido,
    fijar,
  } = useLlamada()
  const [confirmarCambio, setConfirmarCambio] = useState(false)

  // Si ya estoy en la llamada de OTRA sala (mini ventana), esta sala se abre con su propia conexión
  // para chatear sin cortar esa llamada. Al unirse a esta llamada se pide confirmar el cambio.
  const enLlamadaGlobal = videoGlobal.estado === 'en-llamada' || videoGlobal.estado === 'conectando' || videoGlobal.estado === 'pidiendo-permisos'
  const llamadaEnOtra = sala !== null && salaActiva !== null && salaActiva.id !== sala.id && enLlamadaGlobal
  const tiempoRealPropio = useSalaTiempoReal(llamadaEnOtra ? sala.id : null, {
    onSalaActualizada: (nueva) => {
      setSala((actual) => (actual ? { ...actual, nombre: nueva.nombre } : actual))
      setAviso(`El anfitrión cambió el nombre de la sala a «${nueva.nombre}».`)
    },
    onSalaEliminada: () => setSalaEliminada(true),
  })
  const tiempoReal = llamadaEnOtra ? tiempoRealPropio : tiempoRealGlobal
  const video = llamadaEnOtra
    ? { ...videoGlobal, estado: 'inactiva' as const, error: '', unirse: async () => setConfirmarCambio(true) }
    : videoGlobal
  const salaLista = sala !== null && (llamadaEnOtra || salaActiva?.id === sala.id)

  // Los diálogos y el fin de la llamada se ven fuera del modo pantalla completa.
  const salirDeCompleta = video.estado !== 'en-llamada' || salaEliminada || confirmarEliminar
  useEffect(() => {
    if (salirDeCompleta && document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
  }, [salirDeCompleta])

  const { salir: salirVideoGlobal } = videoGlobal
  const opcionesProveedor = useCallback(
    () => ({
      onSalaActualizada: (nueva: { nombre: string }) => {
        setSala((actual) => (actual ? { ...actual, nombre: nueva.nombre } : actual))
        setAviso(`El anfitrión cambió el nombre de la sala a «${nueva.nombre}».`)
      },
      onSalaEliminada: () => {
        setSalaEliminada(true)
        void salirVideoGlobal()
      },
    }),
    [salirVideoGlobal],
  )

  useEffect(() => {
    if (!sala || llamadaEnOtra) return
    abrirSala({ id: sala.id, nombre: sala.nombre }, opcionesProveedor())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sala?.id, sala?.nombre, abrirSala, llamadaEnOtra, opcionesProveedor])

  // Al dejar la pantalla: sin llamada se sale de la sala; con llamada sigue en la mini ventana.
  useEffect(() => {
    if (!sala) return
    const id = sala.id
    return () => soltarSala(id)
  }, [sala?.id, soltarSala]) // eslint-disable-line react-hooks/exhaustive-deps

  // Confirmado: sale de la llamada de la otra sala y entra a la de esta.
  async function cambiarDeLlamada() {
    if (!sala) return
    setConfirmarCambio(false)
    await terminar()
    abrirSala({ id: sala.id, nombre: sala.nombre }, opcionesProveedor(), { unirseALaLlamada: true })
  }

  const historial = useHistorial(salaLista ? sala.id : null, tiempoReal.agregarMensajes)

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
      if (llamadaEnOtra) await tiempoRealPropio.salir()
      else await terminar()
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

  // Flecha de volver: en plena llamada no sale de nada (la llamada sigue en la mini ventana del panel).
  async function salir() {
    if (llamadaEnOtra) await tiempoRealPropio.salir() // la llamada de la otra sala sigue en la mini ventana
    else if (video.estado !== 'en-llamada') await terminar()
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
        <div className="flex flex-col gap-4 rounded-xl border border-borde bg-fondo p-6 sm:p-8">
          <Mensaje tipo="error">{error || 'No pudimos abrir la sala.'}</Mensaje>
          <Boton type="button" onClick={() => void cargar()}>Reintentar</Boton>
          <BotonEnlace to="/panel" tipo="secundario">Volver al panel</BotonEnlace>
        </div>
      </section>
    )
  }

  const esAnfitrion = sala.esCreador !== false

  const { participantes: participantesVideo, principalId, yoPresento, fijadoId } = participantesDeLlamada(video, fijadoPedido)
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

  const enLlamada = video.estado === 'en-llamada'
  const enLaLlamada = tiempoReal.participantes.filter((p) => p.enLlamada).length // personas del salón que están en la videollamada
  const listaVisible = !chatGrande || verPersonas // recuadro mediano: lista siempre a la vista; pantalla completa: según el botón
  const chatEl = (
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
              <p role="alert" className="text-sm text-error-texto">⚠ {historial.error}</p>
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
  )

  const mensajeEmergente =
    aviso ||
    (verBienvenida && state?.recienCreada ? 'Sala creada. Comparte el ID con tus compañeros para que se unan.' : '') ||
    (verBienvenida && state?.recienUnido ? 'Te uniste a la sala. Ya puedes chatear con el grupo.' : '')
  const soloYo = participantesVideo.length === 1 && participantesVideo[0].local === true && !yoPresento && !video.presentador

  return (
    <section className="flex w-full flex-col gap-2 px-3 py-2 md:px-6 lg:h-[calc(100dvh-5rem)] lg:min-h-[34rem]">
      {tiempoReal.estado === 'reconectando' && (
        <div role="status" className="shrink-0 rounded-lg border border-advertencia bg-advertencia-fondo px-4 py-3 text-texto">
          Se perdió la conexión. Estamos reconectándote a la sala…
        </div>
      )}
      {tiempoReal.estado === 'error' && <Mensaje tipo="error">{tiempoReal.errorConexion}</Mensaje>}

      {/* Barra de la sala: todo lo de la sala en una sola línea y ordenado. */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={() => void salir()}
          aria-label={video.estado === 'en-llamada' ? 'Volver al panel sin salir de la llamada' : 'Volver al panel'}
          title={video.estado === 'en-llamada' ? 'Volver al panel (la llamada sigue en una ventana pequeña)' : 'Volver al panel'}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-borde bg-fondo text-texto hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2"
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

      {!enLlamada ? (
        /* Antes de entrar a la llamada: chat en un recuadro centrado con los participantes al lado.
           Con «Pantalla completa» el chat ocupa todo y la lista se muestra u oculta con «Personas». */
        <div className={chatGrande ? 'flex min-h-0 flex-1 flex-col' : 'flex min-h-0 flex-1 flex-col items-center justify-center pb-2 lg:px-4'}>
          <div role="status" aria-live="polite" className="sr-only">{video.anuncio}</div>
          <div role="status" aria-live="polite" className="sr-only">{anuncioControl}</div>
          <div
            className={`grid w-full min-h-0 gap-3 ${listaVisible ? 'lg:grid-cols-[minmax(0,1fr)_20rem]' : ''} ${
              chatGrande ? 'flex-1' : 'max-w-[96rem] lg:h-[min(58rem,100%)]'
            }`}
          >
            <div className="flex min-h-0 min-w-0 flex-col gap-3">
              {video.error && (video.estado === 'inactiva' || video.estado === 'error') && (
                <div className="shrink-0">
                  <Mensaje tipo="error">{video.error}</Mensaje>
                </div>
              )}
              <div className="flex h-[28rem] min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-borde bg-fondo lg:h-auto lg:flex-1">
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-borde px-4 py-2">
                  <div className="flex items-center gap-3">
                    <p aria-hidden="true" className="font-semibold text-texto">Chat</p>
                    {enLaLlamada > 0 && (
                      <span className="flex items-center gap-1.5 rounded-full bg-exito-fondo px-2.5 py-1 text-xs font-semibold text-exito-texto">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-exito" />
                        {enLaLlamada === 1 ? '1 persona en la llamada' : `${enLaLlamada} personas en la llamada`}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <ControlLlamada
                      icono={chatGrande ? <IconoReducir /> : <IconoAmpliar />}
                      etiqueta={chatGrande ? 'Reducir' : 'Pantalla completa'}
                      aria-pressed={chatGrande}
                      aria-label={chatGrande ? 'Reducir el chat' : 'Ver el chat en pantalla completa'}
                      title={chatGrande ? 'Reducir el chat' : 'Ver el chat en pantalla completa'}
                      onClick={() => setChatGrande((v) => !v)}
                    />
                    {chatGrande && (
                      <ControlLlamada
                        icono={<IconoPersonas />}
                        etiqueta={`Personas (${tiempoReal.participantes.length})`}
                        estado={verPersonas ? 'presentando' : 'activo'}
                        aria-expanded={verPersonas}
                        aria-controls="lista-personas"
                        aria-label={verPersonas ? 'Ocultar los participantes' : `Mostrar los participantes (${tiempoReal.participantes.length} conectados)`}
                        title={verPersonas ? 'Ocultar los participantes' : 'Mostrar los participantes'}
                        onClick={() => setVerPersonas((v) => !v)}
                      />
                    )}
                    {video.estado === 'pidiendo-permisos' || video.estado === 'conectando' ? (
                      <Carga texto="Conectando…" className="min-h-11 px-2" />
                    ) : (
                      <Boton
                        type="button"
                        className="min-h-11 gap-2 px-4 py-2 text-sm"
                        disabled={tiempoReal.estado !== 'conectado'}
                        title="Entra a la videollamada para ver y escuchar a tu grupo"
                        onClick={() => void video.unirse()}
                      >
                        <IconoCamara />
                        {video.estado === 'error' ? 'Reintentar' : 'Unirse a la videollamada'}
                      </Boton>
                    )}
                  </div>
                </div>
                {chatEl}
              </div>
            </div>
            <div
              id="lista-personas"
              hidden={!listaVisible}
              className="flex max-h-[20rem] min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-borde bg-fondo lg:max-h-none"
            >
              <div className="shrink-0 border-b border-borde px-4 py-3">
                <p aria-hidden="true" className="flex items-center gap-2 font-semibold text-texto">
                  Participantes
                  <span className="rounded-full bg-superficie px-2 py-0.5 text-sm font-semibold text-texto">{tiempoReal.participantes.length}</span>
                </p>
                <p className="text-sm text-texto-secundario">
                  {tiempoReal.participantes.length === 1 ? '1 en el salón' : `${tiempoReal.participantes.length} en el salón`} ·{' '}
                  {enLaLlamada === 1 ? '1 en la llamada' : `${enLaLlamada} en la llamada`}
                </p>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <Participantes incrustado participantes={tiempoReal.participantes} anfitrionUid={sala.anfitrion.uid} miUid={miUid} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* En la llamada: el video se amplía y el panel lateral se puede ocultar. */
        <div
          ref={escenarioRef}
          className={`grid min-h-0 flex-1 gap-3 ${panel ? 'lg:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_24rem]' : ''} ${
            pantallaCompleta ? 'h-screen w-screen bg-fondo p-3' : ''
          }`}
        >
          <div className="relative flex min-h-[26rem] min-w-0 flex-col overflow-hidden rounded-xl border border-borde bg-superficie lg:min-h-0">
          <div role="status" aria-live="polite" className="sr-only">{video.anuncio}</div>
          <div role="status" aria-live="polite" className="sr-only">{anuncioControl}</div>
          {video.estado === 'en-llamada' && (
            <>
              {/* Avisos sobre el video */}
              <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col items-center gap-2">
                {video.error && (
                  <div role="status" className="pointer-events-auto rounded-lg border border-advertencia bg-advertencia-fondo px-4 py-2 text-texto">
                    {video.error}
                  </div>
                )}
                {(yoPresento || video.presentador) && (
                  <div className="pointer-events-auto flex items-center gap-2 rounded-lg border-2 border-primario bg-info-fondo px-4 py-2 font-semibold text-enlace-hover">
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

              <div className={`min-h-0 flex-1 overflow-y-auto px-2 pb-1 sm:px-3 ${soloYo || video.error || video.errorPantalla || yoPresento || video.presentador ? "pt-14" : "pt-2 sm:pt-3"}`}>
                {participantesVideo.length === 0 ? (
                  <p className="rounded-xl border border-borde bg-fondo p-8 text-center text-texto-secundario">
                    Aún no hay nadie en la videollamada. Comparte el ID de la sala para que tus compañeros se unan.
                  </p>
                ) : (
                  <CuadriculaVideos
                    participantes={participantesVideo}
                    principalId={principalId}
                    avisoSolo={false}
                    fijadoId={fijadoId}
                    onFijar={(id) => {
                      fijar(id)
                      const quien = participantesVideo.find((p) => p.id === (id ?? fijadoId))
                      setAnuncioControl(id ? `Fijaste a ${quien?.nombre ?? 'un participante'}` : 'Dejaste de fijar al participante')
                    }}
                  />
                )}
              </div>

              {/* Controles flotando sobre la llamada. «Salir» va aparte y en rojo para no confundirlo con audio y video. */}
              {/* Barra inferior: controles en el centro y, a la derecha, los botones para mostrar u ocultar el chat y las personas (como Meet). */}
              <div className="relative z-10 mb-3 mt-1 flex shrink-0 flex-wrap items-center justify-center gap-2 px-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
              <span aria-hidden="true" className="hidden lg:block" />
              <div
                role="group"
                aria-label="Controles de la videollamada"
                className="flex w-fit max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-borde bg-fondo p-2 shadow-lg"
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
              <div role="group" aria-label="Paneles de la sala" className="flex gap-2 lg:justify-end">
                {puedePantallaCompleta && (
                  <ControlLlamada
                    icono={pantallaCompleta ? <IconoReducir /> : <IconoAmpliar />}
                    etiqueta={pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}
                    corta={pantallaCompleta ? 'Salir' : 'Completa'}
                    estado={pantallaCompleta ? 'presentando' : 'activo'}
                    aria-pressed={pantallaCompleta}
                    aria-label={pantallaCompleta ? 'Salir de pantalla completa' : 'Ver la videollamada en pantalla completa'}
                    title={pantallaCompleta ? 'Salir de pantalla completa (Esc)' : 'Ver la videollamada en pantalla completa'}
                    onClick={alternarPantallaCompleta}
                    className="[&>span]:hidden"
                  />
                )}
                <ControlLlamada
                  icono={<IconoChat />}
                  etiqueta="Chat"
                  estado={panel === 'chat' ? 'presentando' : 'activo'}
                  aria-pressed={panel === 'chat'}
                  aria-label={panel === 'chat' ? 'Ocultar el chat' : 'Mostrar el chat'}
                  title={panel === 'chat' ? 'Ocultar el chat' : 'Mostrar el chat'}
                  onClick={() => setPanel((p) => (p === 'chat' ? null : 'chat'))}
                />
                <ControlLlamada
                  icono={<IconoPersonas />}
                  etiqueta={`Personas (${tiempoReal.participantes.length})`}
                  estado={panel === 'participantes' ? 'presentando' : 'activo'}
                  aria-pressed={panel === 'participantes'}
                  aria-label={panel === 'participantes' ? 'Ocultar las personas' : `Mostrar las personas (${tiempoReal.participantes.length})`}
                  title={panel === 'participantes' ? 'Ocultar las personas' : 'Mostrar las personas'}
                  onClick={() => setPanel((p) => (p === 'participantes' ? null : 'participantes'))}
                />
              </div>
              </div>
              {!video.pantallaSoportada && (
                <p className="sr-only">Tu navegador no permite compartir pantalla.</p>
              )}
            </>
          )}
          </div>
          {panel && (
            <div className="flex h-[28rem] min-h-0 min-w-0 flex-col lg:h-auto">
              <PanelLateral
                activa={panel}
                onCambiar={setPanel}
                totalParticipantes={tiempoReal.participantes.length}
                totalMensajes={tiempoReal.mensajes.length}
                chat={chatEl}
                participantes={
                  <Participantes incrustado participantes={tiempoReal.participantes} anfitrionUid={sala.anfitrion.uid} miUid={miUid} />
                }
              />
            </div>
          )}
        </div>
      )}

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

      {confirmarCambio && salaActiva && (
        <Dialogo
          titulo="Ya estás en una videollamada"
          onCerrar={() => setConfirmarCambio(false)}
          acciones={
            <>
              <Boton type="button" tipo="secundario" onClick={() => setConfirmarCambio(false)}>
                Seguir en la otra llamada
              </Boton>
              <Boton type="button" onClick={() => void cambiarDeLlamada()}>
                Salir y unirme a esta
              </Boton>
            </>
          }
        >
          <p>
            Estás en la llamada de la sala «{salaActiva.nombre}». Si te unes a la videollamada de «{sala.nombre}», saldrás de esa
            llamada.
          </p>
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