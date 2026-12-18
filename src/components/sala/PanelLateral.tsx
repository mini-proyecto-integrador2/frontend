import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

type Props = {
  chat: ReactNode
  participantes: ReactNode
  totalParticipantes: number
  totalMensajes: number // para avisar «mensajes nuevos» cuando se está en la otra pestaña
  activa?: Pestana // opcional: la sala decide qué pestaña se ve (botones Chat / Personas de la llamada)
  onCambiar?: (p: Pestana) => void
}

export type Pestana = 'chat' | 'participantes'

const clasePestana =
  'flex min-h-11 items-center gap-2 border-b-[3px] px-4 font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-foco'

// Panel lateral con dos pestañas (Chat y Participantes). Se mueve con flechas, Inicio y Fin (patrón de pestañas WAI-ARIA).
export default function PanelLateral({ chat, participantes, totalParticipantes, totalMensajes, activa: activaExterna, onCambiar }: Props) {
  const [activaInterna, setActivaInterna] = useState<Pestana>('chat')
  const activa = activaExterna ?? activaInterna
  const setActiva = (p: Pestana) => {
    setActivaInterna(p)
    onCambiar?.(p)
  }
  const [vistos, setVistos] = useState(0)
  const base = useId()
  const refs = useRef<Record<Pestana, HTMLButtonElement | null>>({ chat: null, participantes: null })

  // Estando en el chat, todo lo recibido cuenta como visto.
  if (activa === 'chat' && vistos !== totalMensajes) setVistos(totalMensajes)
  const hayNuevos = activa !== 'chat' && totalMensajes > vistos

  function mover(e: KeyboardEvent) {
    const orden: Pestana[] = ['chat', 'participantes']
    let destino: Pestana | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') destino = activa === 'chat' ? 'participantes' : 'chat'
    if (e.key === 'Home') destino = orden[0]
    if (e.key === 'End') destino = orden[1]
    if (destino) {
      e.preventDefault()
      setActiva(destino)
      refs.current[destino]?.focus()
    }
  }

  const idTab = (p: Pestana) => `${base}-tab-${p}`
  const idPanel = (p: Pestana) => `${base}-panel-${p}`

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-borde bg-fondo">
      <div role="tablist" aria-label="Chat y participantes" onKeyDown={mover} className="flex shrink-0 border-b border-borde px-2">
        <button
          ref={(el) => { refs.current.chat = el }}
          role="tab"
          type="button"
          id={idTab('chat')}
          aria-selected={activa === 'chat'}
          aria-controls={idPanel('chat')}
          tabIndex={activa === 'chat' ? 0 : -1}
          onClick={() => setActiva('chat')}
          className={`${clasePestana} ${activa === 'chat' ? 'border-primario text-enlace' : 'border-transparent text-texto-secundario hover:text-texto'}`}
        >
          Chat
          {hayNuevos && (
            <span className="flex items-center gap-1 rounded-full bg-primario px-2 py-0.5 text-xs font-semibold text-white">
              Nuevos
            </span>
          )}
        </button>
        <button
          ref={(el) => { refs.current.participantes = el }}
          role="tab"
          type="button"
          id={idTab('participantes')}
          aria-selected={activa === 'participantes'}
          aria-controls={idPanel('participantes')}
          tabIndex={activa === 'participantes' ? 0 : -1}
          onClick={() => setActiva('participantes')}
          className={`${clasePestana} ${activa === 'participantes' ? 'border-primario text-enlace' : 'border-transparent text-texto-secundario hover:text-texto'}`}
        >
          Participantes
          <span className="rounded-full bg-superficie px-2 py-0.5 text-sm font-semibold text-texto">{totalParticipantes}</span>
        </button>
      </div>
      <div role="tabpanel" id={idPanel('chat')} aria-labelledby={idTab('chat')} hidden={activa !== 'chat'} className="flex min-h-0 flex-1 flex-col">
        {chat}
      </div>
      <div role="tabpanel" id={idPanel('participantes')} aria-labelledby={idTab('participantes')} hidden={activa !== 'participantes'} className="min-h-0 flex-1 overflow-y-auto">
        {participantes}
      </div>
    </div>
  )
}
