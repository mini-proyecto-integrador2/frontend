import type { Presente } from '../../services/tiempoReal'

type Props = { participantes: Presente[]; anfitrionUid: string; miUid?: string; incrustado?: boolean }

// Zona de participantes conectados (se actualiza con el evento sala:presencia).
export default function Participantes({ participantes, anfitrionUid, miUid, incrustado = false }: Props) {
  return (
    <aside
      aria-labelledby="titulo-participantes"
      className={incrustado ? 'flex flex-col gap-2 p-3' : 'flex flex-col gap-3 rounded-xl border border-borde bg-fondo p-4 sm:p-5'}
    >
      <h2 id="titulo-participantes" className={incrustado ? 'sr-only' : 'text-lg font-semibold text-texto'}>
        Participantes ({participantes.length})
      </h2>
      {participantes.length === 0 ? (
        <p className="text-base text-texto-secundario">Nadie más está conectado en este momento.</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {participantes.map((p) => (
            <li key={p.uid} className="flex min-h-11 items-center gap-3 rounded-lg px-2">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-acento text-sm font-semibold text-white">
                {p.username.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 truncate text-texto">
                {p.username}
                {p.uid === miUid && <span className="text-texto-secundario"> (tú)</span>}
              </span>
              {p.uid === anfitrionUid && (
                <span className="rounded-full bg-exito-fondo px-2 py-0.5 text-xs font-medium text-exito-texto">Anfitrión</span>
              )}
              {p.enLlamada && (
                <span className="ml-auto flex shrink-0 items-center gap-1 text-xs font-medium text-enlace" title="Está en la videollamada">
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 11" />
                    <rect x="2" y="6" width="14" height="12" rx="2" />
                  </svg>
                  En llamada
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
