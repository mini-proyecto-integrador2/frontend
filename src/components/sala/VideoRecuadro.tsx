import { useEffect, useRef, useState } from 'react'
import { IconoParlante, IconoParlanteApagado } from './IconosControl'

type Props = {
  stream: MediaStream | null
  nombre: string
  camara: boolean
  microfono: boolean
  local?: boolean
  presentando?: boolean // este recuadro muestra una pantalla compartida
  llenar?: boolean // ocupa todo el alto de su celda (cuadrícula a pantalla completa) en vez de 16:9
  fijado?: boolean // Sprint 6: esta persona está fijada (se ve en grande)
  onFijar?: () => void // si viene, se muestra el botón de fijar / dejar de fijar
  compacto?: boolean // recuadros pequeños (mini ventana): botones más chicos
}

const IconoFijar = ({ activo }: { activo: boolean }) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill={activo ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </svg>
)

// Colores de los avatares A–D de la guía visual; el color se elige según el nombre para que sea estable.
const COLORES_AVATAR = ['#BFDBFE', '#FDE68A', '#BBF7D0', '#FBCFE8']

function colorDe(nombre: string) {
  const suma = Array.from(nombre).reduce((total, letra) => total + letra.charCodeAt(0), 0)
  return COLORES_AVATAR[suma % COLORES_AVATAR.length]
}

// Íconos de «micrófono apagado» y «cámara apagada» (estilo Lucide, igual que el resto del producto).
function IconoApagado({ tipo }: { tipo: 'microfono' | 'camara' }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {tipo === 'microfono' ? (
        <>
          <line x1="2" x2="22" y1="2" y2="22" />
          <path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" />
          <path d="M5 10v2a7 7 0 0 0 12 5" />
          <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33" />
          <path d="M9 9v3a3 3 0 0 0 5.12 2.12" />
          <line x1="12" x2="12" y1="19" y2="22" />
        </>
      ) : (
        <>
          <path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" />
          <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" />
          <path d="m2 2 20 20" />
        </>
      )}
    </svg>
  )
}

// US-09: un recuadro de la cuadrícula. Muestra el video, o el avatar con la inicial si no hay cámara.
export function VideoRecuadro({ stream, nombre, camara, microfono, local = false, presentando = false, llenar = false, fijado = false, onFijar, compacto = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [silenciado, setSilenciado] = useState(false)

  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream
  }, [stream])

  const verVideo = camara && stream !== null
  const nombreVisible = local ? 'Tú' : nombre
  const boton = compacto ? 'h-8 w-8' : 'h-10 w-10'
  const etiqueta = `${fijado ? 'Fijado. ' : ''}${presentando ? `Pantalla de ${nombreVisible}. ` : ''}${nombreVisible}: micrófono ${microfono ? 'encendido' : 'apagado'}, cámara ${camara ? 'encendida' : 'apagada'}`

  return (
    <figure aria-label={etiqueta} className={`relative w-full overflow-hidden rounded-xl border border-borde bg-superficie ${llenar ? 'h-full min-h-0' : 'aspect-video'}`}>
      {/* El video propio va siempre silenciado para evitar el eco. Sin cámara se oculta con invisible (no hidden) para no cortar el audio. */}
      <video ref={ref} autoPlay playsInline muted={local || silenciado} className={`h-full w-full ${presentando ? 'bg-black object-contain' : fijado ? 'bg-black object-contain' : 'object-cover'} ${verVideo ? '' : 'invisible'}`} />
      {!verVideo && (
        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <span
            style={{ backgroundColor: colorDe(nombre) }}
            className="font-titulo flex -mt-5 h-9 w-9 items-center justify-center rounded-full text-base font-bold text-black sm:mt-0 sm:h-16 sm:w-16 sm:text-2xl lg:h-20 lg:w-20 lg:text-3xl"
          >
            {nombre.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      {/* Silenciar el audio de otra persona (solo para uno mismo). Se alcanza con teclado y anuncia su estado. */}
      <div className="absolute right-2 top-2 flex gap-1.5">
        {/* Sprint 6: fijar a esta persona para verla en grande (solo cambia lo que veo yo). */}
        {onFijar && (
          <button
            type="button"
            title={fijado ? `Dejar de fijar a ${nombreVisible}` : `Fijar a ${nombreVisible}`}
            aria-label={fijado ? `Dejar de fijar a ${nombreVisible}` : `Fijar a ${nombreVisible}`}
            aria-pressed={fijado}
            onClick={onFijar}
            className={`flex ${boton} items-center justify-center rounded-md text-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white ${fijado ? 'bg-primario hover:bg-primario-oscuro' : 'bg-black/70 hover:bg-black'}`}
          >
            <IconoFijar activo={fijado} />
          </button>
        )}
        {/* Silenciar el audio de otra persona (solo para uno mismo). Se alcanza con teclado y anuncia su estado. */}
        {!local && (
          <button
            type="button"
            title={silenciado ? `Activar audio de ${nombre}` : `Silenciar a ${nombre}`}
            aria-label={silenciado ? `Activar audio de ${nombre}` : `Silenciar a ${nombre}`}
            onClick={() => setSilenciado((s) => !s)}
            className={`flex ${boton} items-center justify-center rounded-md bg-black/70 text-white hover:bg-black focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white`}
          >
            {silenciado ? <IconoParlanteApagado /> : <IconoParlante />}
          </button>
        )}
      </div>
      {(presentando || fijado) && (
        <span aria-hidden="true" className="absolute left-2 top-2 flex gap-1">
          {presentando && <span className="rounded-md bg-primario px-2 py-1 text-xs font-semibold text-white">Presentando</span>}
          {fijado && <span className="rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white">Fijado</span>}
        </span>
      )}
      {/* La información ya está en el aria-label de la figura, por eso el pie se oculta a los lectores de pantalla. */}
      <figcaption aria-hidden="true" className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/70 px-3 py-2 text-sm text-white">
        <span className="min-w-0 flex-1 truncate">{nombreVisible}</span>
        {!microfono && <IconoApagado tipo="microfono" />}
        {!camara && <IconoApagado tipo="camara" />}
      </figcaption>
    </figure>
  )
}