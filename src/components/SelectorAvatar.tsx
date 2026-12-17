import { useId } from 'react'
import DibujoAvatar from './DibujoAvatar'
import { ESTILOS, TONOS, componer, descomponer } from './avatares'
import type { AvatarId } from './avatares'

export type { AvatarId } from './avatares'

type Props = {
  value: AvatarId
  onChange: (id: AvatarId) => void
  label?: string
  ayuda?: string
}

const MARCA =
  'absolute -right-1 -top-1 hidden h-5 w-5 items-center justify-center rounded-full bg-primario text-white shadow peer-checked:flex'

function Check() {
  return (
    <span aria-hidden="true" className={MARCA}>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="5 12 10 17 19 7" />
      </svg>
    </span>
  )
}

// El avatar se arma con dos elecciones: el peinado (3 mujeres y 3 hombres) y el tono de piel.
export default function SelectorAvatar({
  value,
  onChange,
  label = 'Avatar',
  ayuda = 'Elige cómo te verán tus compañeros',
}: Props) {
  const id = useId()
  const { estilo, tono } = descomponer(value)

  return (
    <fieldset className="flex min-w-0 flex-col gap-1" aria-describedby={`${id}-ayuda`}>
      <legend className="mb-1 font-medium text-texto">{label}</legend>

      <div className="flex flex-col gap-2">
        <fieldset className="min-w-0">
          <legend className="mb-1 text-sm text-texto-secundario">Personaje</legend>
          <div className="flex flex-wrap gap-2">
            {ESTILOS.map((e) => (
              <label key={e.id} className="relative cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-estilo`}
                  value={e.id}
                  checked={estilo.id === e.id}
                  onChange={() => onChange(componer(e.id, tono.id))}
                  className="peer sr-only"
                />
                <span
                  style={{ backgroundColor: e.color }}
                  className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-transparent peer-checked:border-primario peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primario-oscuro"
                >
                  <DibujoAvatar id={componer(e.id, tono.id)} />
                  <span className="sr-only">{e.nombre}</span>
                </span>
                <Check />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-1 text-sm text-texto-secundario">Tono de piel</legend>
          <div className="flex flex-wrap gap-2">
            {[...TONOS].reverse().map((t) => (
              <label key={t.id} className="relative cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-tono`}
                  value={t.id}
                  checked={tono.id === t.id}
                  onChange={() => onChange(componer(estilo.id, t.id))}
                  className="peer sr-only"
                />
                <span
                  style={{ backgroundColor: t.color }}
                  className="flex h-8 w-8 rounded-full border-2 border-texto/40 peer-checked:border-primario peer-checked:ring-2 peer-checked:ring-primario peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primario-oscuro"
                >
                  <span className="sr-only">{t.nombre}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <p id={`${id}-ayuda`} className="sr-only">
        {ayuda}
      </p>
    </fieldset>
  )
}
