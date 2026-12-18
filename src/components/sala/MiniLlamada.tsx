import { useEffect, useRef } from 'react'
import { matchPath, useLocation, useNavigate } from 'react-router-dom'
import { useLlamada } from '../../context/LlamadaContexto'
import { ControlLlamada } from './ControlLlamada'
import { VideoRecuadro } from './VideoRecuadro'
import { IconoAmpliar, IconoCamara, IconoCamaraApagada, IconoMicrofono, IconoMicrofonoApagado, IconoSalir } from './IconosControl'
import { participantesDeLlamada } from './participantesLlamada'

// Audio de quien no cabe en la mini ventana: así se le sigue escuchando.
function AudioRemoto({ stream }: { stream: MediaStream | null }) {
  const ref = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream
  }, [stream])
  return <audio ref={ref} autoPlay />
}

const MAX_RECUADROS = 4

// Sprint 6: ventana pequeña flotante (como Meet o Zoom) cuando la persona sale de la pantalla de la sala
// sin salir de la llamada. Muestra el mosaico, o la pantalla compartida si alguien presenta.
export default function MiniLlamada() {
  const { salaActiva, video, terminar, fijadoId: fijadoPedido, fijar } = useLlamada()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (!salaActiva || video.estado !== 'en-llamada') return null
  if (matchPath({ path: `/sala/${salaActiva.id}`, end: true }, pathname)) return null

  const { participantes, principalId, fijadoId } = participantesDeLlamada(video, fijadoPedido)
  const principal = principalId ? participantes.find((p) => p.id === principalId) : undefined
  const visibles = principal ? [principal] : participantes.slice(0, MAX_RECUADROS)
  const ocultos = participantes.filter((p) => !p.local && !visibles.some((v) => v.id === p.id))
  const extra = principal ? 0 : participantes.length - visibles.length
  const columnas = visibles.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
  const total = participantes.length

  async function salirDeLlamada() {
    await terminar()
  }

  return (
    <section
      aria-label={`Videollamada en curso: ${salaActiva.nombre}`}
      className="fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-borde bg-fondo shadow-2xl"
    >
      <div className="flex items-center gap-2 border-b border-borde px-3 py-2">
        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-exito" />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-texto" title={salaActiva.nombre}>
          {salaActiva.nombre}
        </p>
        <span className="shrink-0 text-xs text-texto-secundario">
          {principal?.pantalla
            ? `${principal.local ? 'Estás' : `${principal.nombre} está`} presentando`
            : principal
              ? `Fijado: ${principal.nombre}`
              : `${total} en la llamada`}
        </span>
      </div>

      <div className="relative aspect-video bg-superficie p-1.5">
        <div className={`grid h-full auto-rows-fr gap-1.5 ${columnas}`}>
          {visibles.map((p) => (
            <VideoRecuadro
              key={p.id}
              stream={p.stream}
              nombre={p.nombre}
              camara={p.camara}
              microfono={p.microfono}
              local={p.local}
              presentando={!!p.pantalla}
              fijado={p.id === fijadoId}
              onFijar={total > 1 ? () => fijar(p.id === fijadoId ? null : p.id) : undefined}
              compacto
              llenar
            />
          ))}
        </div>
        {extra > 0 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">
            +{extra}
          </span>
        )}
        {ocultos.map((p) => (
          <AudioRemoto key={p.id} stream={p.stream} />
        ))}
      </div>

      <div role="group" aria-label="Controles de la videollamada" className="flex items-center justify-center gap-2 px-3 py-2">
        <ControlLlamada
          icono={video.microfonoActivo ? <IconoMicrofono /> : <IconoMicrofonoApagado />}
          etiqueta={video.microfonoActivo ? 'Silenciar' : 'Activar'}
          estado={video.microfonoActivo ? 'activo' : 'apagado'}
          aria-label={video.microfonoActivo ? 'Apagar micrófono' : 'Encender micrófono'}
          aria-pressed={!video.microfonoActivo}
          disabled={!video.local?.getAudioTracks().length}
          onClick={video.alternarMicrofono}
          className="sm:[&>span]:hidden"
        />
        <ControlLlamada
          icono={video.camaraActiva ? <IconoCamara /> : <IconoCamaraApagada />}
          etiqueta={video.camaraActiva ? 'Apagar' : 'Encender'}
          estado={video.camaraActiva ? 'activo' : 'apagado'}
          aria-label={video.camaraActiva ? 'Apagar cámara' : 'Encender cámara'}
          aria-pressed={!video.camaraActiva}
          disabled={!video.local?.getVideoTracks().length}
          onClick={video.alternarCamara}
          className="sm:[&>span]:hidden"
        />
        <ControlLlamada
          icono={<IconoAmpliar />}
          etiqueta="Volver a la sala"
          estado="presentando"
          aria-label={`Volver a la sala ${salaActiva.nombre}`}
          onClick={() => navigate(`/sala/${salaActiva.id}`)}
          className="flex-1 [&>span]:inline"
        />
        <button
          type="button"
          aria-label="Salir de la videollamada"
          title="Salir de la videollamada"
          onClick={() => void salirDeLlamada()}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-error px-3 text-white hover:brightness-90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2"
        >
          <IconoSalir />
        </button>
      </div>
    </section>
  )
}
