import { useId, useState } from 'react'

// Ícono «!» que explica el asterisco de los campos obligatorios.
// Se abre con el mouse, con el foco del teclado o con un toque, y se cierra con Esc
// (WCAG 1.4.13: contenido al pasar el mouse o al enfocar, descartable y que no desaparece al moverse sobre él).
export default function AyudaCampos({ texto = 'Los campos marcados con * son obligatorios.' }: { texto?: string }) {
  const idTexto = useId()
  const [abierto, setAbierto] = useState(false)

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setAbierto(true)}
      onMouseLeave={() => setAbierto(false)}
    >
      <button
        type="button"
        aria-label="Información sobre los campos obligatorios"
        aria-describedby={idTexto}
        onClick={() => setAbierto(true)}
        onFocus={() => setAbierto(true)}
        onBlur={() => setAbierto(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setAbierto(false)
        }}
        className="flex size-11 items-center justify-center rounded-full text-primario hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </button>
      <span
        id={idTexto}
        role="tooltip"
        className={`absolute left-1/2 top-full z-10 mt-1 w-64 -translate-x-1/2 rounded-lg border border-borde bg-fondo p-3 text-base text-texto shadow-md ${abierto ? 'block' : 'hidden'}`}
      >
        {texto}
      </span>
    </span>
  )
}
