import { useEffect, useId, useRef, useState } from 'react'

// Sprint 6: el usuario escoge el fondo del área de mensajes. Se guarda en este navegador.
export const FONDOS = [
  { id: 'liso', nombre: 'Liso', grupo: 'diseno' },
  { id: 'puntos', nombre: 'Puntos', grupo: 'diseno' },
  { id: 'cuadricula', nombre: 'Cuadrícula', grupo: 'diseno' },
  { id: 'cuaderno', nombre: 'Cuaderno', grupo: 'diseno' },
  { id: 'azul', nombre: 'Azul', grupo: 'suave' },
  { id: 'verde', nombre: 'Verde', grupo: 'suave' },
  { id: 'rosado', nombre: 'Rosado', grupo: 'suave' },
  { id: 'morado', nombre: 'Morado', grupo: 'suave' },
  { id: 'naranja', nombre: 'Naranja', grupo: 'suave' },
  { id: 'amarillo', nombre: 'Amarillo', grupo: 'suave' },
  { id: 'negro', nombre: 'Negro', grupo: 'intenso' },
  { id: 'gris', nombre: 'Gris', grupo: 'intenso' },
  { id: 'vinotinto', nombre: 'Vinotinto', grupo: 'intenso' },
  { id: 'uva', nombre: 'Morado oscuro', grupo: 'intenso' },
] as const

const GRUPOS = [
  { id: 'diseno', titulo: 'Diseños' },
  { id: 'suave', titulo: 'Colores suaves' },
  { id: 'intenso', titulo: 'Colores oscuros' },
] as const

export type FondoChat = (typeof FONDOS)[number]['id']

const CLAVE = 'salon-fondo-chat'

function leer(): FondoChat {
  try {
    const v = localStorage.getItem(CLAVE)
    return FONDOS.some((f) => f.id === v) ? (v as FondoChat) : 'liso'
  } catch {
    return 'liso'
  }
}

export function useFondoChat() {
  const [fondo, setFondo] = useState<FondoChat>(leer)
  function cambiar(f: FondoChat) {
    setFondo(f)
    try {
      localStorage.setItem(CLAVE, f)
    } catch {
      // Sin almacenamiento: dura mientras la pestaña esté abierta.
    }
  }
  return [fondo, cambiar] as const
}

const IconoPaleta = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13.5" cy="6.5" r="1" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r="1" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r="1" fill="currentColor" />
    <circle cx="6.5" cy="12.5" r="1" fill="currentColor" />
    <path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6c0-4.9-4.5-8.6-10-8.6Z" />
  </svg>
)

// Botón con paleta: abre una pequeña ventana con las muestras (radios), se cierra con Escape o al hacer clic afuera.
export default function SelectorFondoChat({ fondo, onCambiar }: { fondo: FondoChat; onCambiar: (f: FondoChat) => void }) {
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const id = useId()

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

  return (
    <div ref={caja} className="relative shrink-0">
      <button
        ref={boton}
        type="button"
        aria-label="Fondo del chat"
        title="Cambiar el fondo del chat"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((v) => !v)}
        className="flex size-12 items-center justify-center rounded-lg border border-borde bg-fondo text-enlace hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2"
      >
        <IconoPaleta />
      </button>
      {abierto && (
        <fieldset
          id={id}
          className="absolute bottom-full left-0 z-20 mb-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-borde bg-fondo p-3 shadow-lg"
        >
          <legend className="sr-only">Fondo del chat</legend>
          <p aria-hidden="true" className="mb-1 text-sm font-semibold text-texto">Fondo del chat</p>
          {GRUPOS.map((g) => (
            <div key={g.id} className="mt-2">
              <p aria-hidden="true" className="mb-1 text-xs font-semibold text-texto-secundario">{g.titulo}</p>
              <div className="grid grid-cols-4 gap-2">
                {FONDOS.filter((f) => f.grupo === g.id).map((f) => (
                  <label key={f.id} title={f.nombre} className="flex cursor-pointer flex-col items-center gap-1 text-[11px] leading-tight text-texto-secundario">
                    <input
                      type="radio"
                      name={`${id}-fondo`}
                      value={f.id}
                      checked={fondo === f.id}
                      onChange={() => onCambiar(f.id)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`fondo-chat-${f.id} h-10 w-full rounded-lg border-2 border-borde peer-checked:border-primario peer-checked:ring-2 peer-checked:ring-primario peer-focus-visible:ring-[3px] peer-focus-visible:ring-foco`}
                    />
                    <span className="text-center peer-checked:font-semibold peer-checked:text-texto">{f.nombre}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
      )}
    </div>
  )
}
