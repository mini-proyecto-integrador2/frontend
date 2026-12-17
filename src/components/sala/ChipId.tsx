import { useEffect, useState } from 'react'

type Props = { id: string; onCopiado?: () => void; onError?: () => void }

// ID de la sala con un botón de copiar. Es compacto para que quepa en la barra superior.
export default function ChipId({ id, onCopiado, onError }: Props) {
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (!copiado) return
    const t = setTimeout(() => setCopiado(false), 3000)
    return () => clearTimeout(t)
  }, [copiado])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(id)
      setCopiado(true)
      onCopiado?.()
    } catch {
      onError?.()
    }
  }

  return (
    <div className="flex h-11 items-center gap-1 rounded-lg bg-superficie pl-3 pr-1 text-texto">
      <span className="text-texto-secundario">ID</span>
      <strong className="font-semibold">{id}</strong>
      <button
        type="button"
        onClick={() => void copiar()}
        aria-label={copiado ? 'ID copiado' : 'Copiar ID de la sala'}
        title={copiado ? 'ID copiado' : 'Copiar ID'}
        className="flex size-9 items-center justify-center rounded-lg text-primario hover:bg-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {copiado ? (
            <polyline points="5 12 10 17 19 7" />
          ) : (
            <>
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </>
          )}
        </svg>
      </button>
    </div>
  )
}
