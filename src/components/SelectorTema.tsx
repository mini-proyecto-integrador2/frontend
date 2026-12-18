import { useTema } from '../tema'
import type { Tema } from '../tema'

// Sprint 6: botón del encabezado que alterna Claro → Oscuro → Como el sistema.
// El nombre accesible dice el tema actual y qué hace el botón.
const SIGUIENTE: Record<Tema, Tema> = { claro: 'oscuro', oscuro: 'sistema', sistema: 'claro' }
const NOMBRE: Record<Tema, string> = { claro: 'Claro', oscuro: 'Oscuro', sistema: 'Como el sistema' }

function Icono({ tema }: { tema: Tema }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 text-enlace" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {tema === 'claro' && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </>
      )}
      {tema === 'oscuro' && <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />}
      {tema === 'sistema' && (
        <>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </>
      )}
    </svg>
  )
}

export default function SelectorTema() {
  const [tema, setTema] = useTema()
  const siguiente = SIGUIENTE[tema]
  return (
    <button
      type="button"
      onClick={() => setTema(siguiente)}
      aria-label={`Tema: ${NOMBRE[tema]}. Cambiar a ${NOMBRE[siguiente].toLowerCase()}`}
      title={`Tema: ${NOMBRE[tema]} (clic para cambiar a ${NOMBRE[siguiente].toLowerCase()})`}
      className="flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold text-texto hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2"
    >
      <Icono tema={tema} />
      <span className="md:sr-only xl:not-sr-only">{NOMBRE[tema]}</span>
    </button>
  )
}
