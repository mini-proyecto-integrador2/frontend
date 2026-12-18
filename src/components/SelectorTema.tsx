import { useEffect, useId, useRef, useState } from 'react'
import { useTema } from '../tema'
import type { Tema } from '../tema'

// Sprint 6 (corrección de usabilidad): antes era un botón que alternaba el tema en cada clic y no se
// entendía qué iba a pasar. Ahora el botón dice «Tema: …» y abre un menú con las tres opciones a la vista.
const OPCIONES: { id: Tema; nombre: string; ayuda: string }[] = [
  { id: 'claro', nombre: 'Claro', ayuda: 'Fondo blanco' },
  { id: 'oscuro', nombre: 'Oscuro', ayuda: 'Fondo oscuro, descansa la vista' },
  { id: 'sistema', nombre: 'Como el sistema', ayuda: 'Usa el modo de tu computador o celular' },
]

function Icono({ tema, className = 'size-5 text-enlace' }: { tema: Tema; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const id = useId()
  const actual = OPCIONES.find((o) => o.id === tema) ?? OPCIONES[2]

  useEffect(() => {
    if (!abierto) return
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAbierto(false)
        boton.current?.focus()
      }
    }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])

  function elegir(t: Tema) {
    setTema(t)
    setAbierto(false)
    boton.current?.focus()
  }

  return (
    <div ref={caja} className="relative">
      <button
        ref={boton}
        type="button"
        aria-haspopup="true"
        aria-expanded={abierto}
        aria-controls={id}
        aria-label={`Tema de la aplicación: ${actual.nombre}. Cambiar tema`}
        onClick={() => setAbierto((v) => !v)}
        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 font-semibold text-texto hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2"
      >
        <Icono tema={tema} />
        <span>
          Tema: <span className="font-normal">{actual.nombre}</span>
        </span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {abierto && (
        <div
          id={id}
          role="group"
          aria-label="Tema de la aplicación"
          className="absolute left-0 z-50 mt-2 w-72 rounded-xl border border-borde bg-fondo p-2 shadow-lg md:left-auto md:right-0"
        >
          {OPCIONES.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={tema === o.id}
              onClick={() => elegir(o.id)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-foco ${tema === o.id ? 'bg-superficie' : ''}`}
            >
              <Icono tema={o.id} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-texto">{o.nombre}</span>
                <span className="block text-sm text-texto-secundario">{o.ayuda}</span>
              </span>
              {tema === o.id && (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-enlace" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
