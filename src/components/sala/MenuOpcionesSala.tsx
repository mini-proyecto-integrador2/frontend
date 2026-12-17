import { useEffect, useId, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent } from 'react'

type Props = { onEditar: () => void; onEliminar: () => void }

const item =
  'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro'

// «Opciones de la sala» (solo anfitrión): agrupa Editar y Eliminar en un menú para que no queden sueltos.
// Se abre con clic o Enter; se cierra con Esc, al hacer clic fuera o al salir con Tab.
export default function MenuOpcionesSala({ onEditar, onEliminar }: Props) {
  const [abierto, setAbierto] = useState(false)
  const raiz = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const idMenu = useId()

  useEffect(() => {
    if (!abierto) return
    const fuera = (e: MouseEvent) => {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAbierto(false)
    }
    document.addEventListener('mousedown', fuera)
    return () => document.removeEventListener('mousedown', fuera)
  }, [abierto])

  function alTeclear(e: KeyboardEvent) {
    if (e.key === 'Escape' && abierto) {
      setAbierto(false)
      boton.current?.focus()
    }
  }

  function alPerderFoco(e: FocusEvent) {
    if (!raiz.current?.contains(e.relatedTarget as Node | null)) setAbierto(false)
  }

  function elegir(accion: () => void) {
    setAbierto(false)
    accion()
  }

  return (
    <div ref={raiz} className="relative" onKeyDown={alTeclear} onBlur={alPerderFoco}>
      <button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        aria-controls={idMenu}
        onClick={() => setAbierto((v) => !v)}
        className="flex h-11 items-center gap-2 rounded-lg border border-borde bg-fondo px-4 font-semibold text-texto hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro focus-visible:ring-offset-2"
      >
        Opciones de la sala
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 transition-transform ${abierto ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {abierto && (
        <ul id={idMenu} className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-borde bg-fondo p-1.5 shadow-lg">
          <li>
            <button type="button" className={`${item} text-texto hover:bg-superficie`} onClick={() => elegir(onEditar)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 text-primario" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              Editar sala
            </button>
          </li>
          <li>
            <button type="button" className={`${item} text-error hover:bg-error-fondo`} onClick={() => elegir(onEliminar)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
              Eliminar sala
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}
