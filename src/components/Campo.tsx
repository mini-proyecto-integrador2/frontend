import { useId, useState } from 'react'
import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  ayuda?: string
  // Solo para contraseñas: agrega el botón con ícono de ojo para mostrar u ocultar (WCAG 3.3.8).
  alternar?: boolean
}

export default function Campo({
  label,
  error,
  ayuda,
  alternar = false,
  type,
  id,
  className = '',
  ...resto
}: Props) {
  const idAuto = useId()
  const [visible, setVisible] = useState(false)
  const idCampo = id ?? idAuto
  const idAyuda = `${idCampo}-ayuda`
  const idError = `${idCampo}-error`

  const describedBy =
    [error ? idError : null, ayuda ? idAyuda : null].filter(Boolean).join(' ') ||
    undefined

  const clasesInput = [
    'w-full rounded-lg border bg-white px-4 py-3 text-texto',
    'placeholder:text-texto-secundario',
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:border disabled:border-borde disabled:bg-superficie disabled:text-texto-secundario',
    alternar ? 'pr-14' : '',
    error ? 'border-error' : 'border-borde',
    className,
  ].join(' ')

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={idCampo} className="font-medium text-texto">
        {label}
      </label>

      <div className="relative">
        <input
          id={idCampo}
          type={alternar ? (visible ? 'text' : 'password') : type}
          className={clasesInput}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...resto}
        />
        {alternar && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-pressed={visible}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-primario hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {visible ? (
                <>
                  {/* Ojo tachado: la contraseña se ve, pulsar la oculta */}
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </>
              ) : (
                <>
                  {/* Ojo abierto: la contraseña está oculta, pulsar la muestra */}
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        )}
      </div>

      {ayuda && !error && (
        <p id={idAyuda} className="text-sm text-texto-secundario">
          {ayuda}
        </p>
      )}

      {error && (
        <p
          id={idError}
          role="alert"
          className="flex items-start gap-2 text-sm text-error"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="mt-0.5 h-4 w-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}