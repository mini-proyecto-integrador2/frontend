import { VideoRecuadro } from './VideoRecuadro'

export type Participante = {
  id: string
  nombre: string
  stream: MediaStream | null
  camara: boolean
  microfono: boolean
  local?: boolean
}


// 1 persona: un recuadro grande · 2: dos columnas (una en celular) · 3–4: 2×2 · 5 o más: 3 columnas (2 en celular).
function clasesGrid(total: number) {
  if (total <= 1) return 'mx-auto max-w-2xl grid-cols-1'
  if (total === 2) return 'grid-cols-1 md:grid-cols-2'
  if (total <= 4) return 'mx-auto max-w-3xl grid-cols-2'
  return 'grid-cols-2 lg:grid-cols-3'
}

// US-09: la cuadrícula se reorganiza según el número de personas sin deformar los videos.
export function CuadriculaVideos({
  participantes,
  principalId = null,
  avisoSolo = true,
}: {
  participantes: Participante[]
  principalId?: string | null
  avisoSolo?: boolean // si es false, quien usa el componente muestra el aviso «Estás solo por ahora»
}) {
  if (participantes.length === 0) return null
  const principal = principalId ? participantes.find((p) => p.id === principalId) : undefined

  // US-14: quien presenta ocupa el recuadro grande y los demás quedan en una fila pequeña debajo.
  if (principal) {
    const resto = participantes.filter((p) => p.id !== principal.id)
    return (
      <div className="flex min-h-full flex-col justify-center gap-3">
        <div role="group" aria-label="Pantalla compartida" className="mx-auto w-full max-w-5xl">
          <VideoRecuadro stream={principal.stream} nombre={principal.nombre} camara={principal.camara} microfono={principal.microfono} local={principal.local} presentando />
        </div>
        {resto.length > 0 && (
          <div role="group" aria-label="Otros participantes de la videollamada" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {resto.map((p) => (
              <VideoRecuadro key={p.id} stream={p.stream} nombre={p.nombre} camara={p.camara} microfono={p.microfono} local={p.local} />
            ))}
          </div>
        )}
      </div>
    )
  }
  const soloYo = participantes.length === 1 && participantes[0].local

  return (
    <div className="flex min-h-full flex-col justify-center">
      <div
        role="group"
        aria-label="Participantes de la videollamada"
        className={`grid w-full gap-3 sm:gap-4 ${clasesGrid(participantes.length)}`}
      >
        {participantes.map((p) => (
          <VideoRecuadro key={p.id} stream={p.stream} nombre={p.nombre} camara={p.camara} microfono={p.microfono} local={p.local} />
        ))}
      </div>
      {soloYo && avisoSolo && (
        <p className="mt-3 text-center text-sm text-texto-secundario">
          Estás solo por ahora. Comparte el ID de la sala para que tus compañeros se unan.
        </p>
      )}
    </div>
  )
}