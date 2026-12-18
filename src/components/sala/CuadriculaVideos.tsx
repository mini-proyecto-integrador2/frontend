import { VideoRecuadro } from './VideoRecuadro'

export type Participante = {
  id: string
  nombre: string
  stream: MediaStream | null
  camara: boolean
  microfono: boolean
  local?: boolean
  pantalla?: boolean // está compartiendo pantalla
}


// La cuadrícula llena todo el espacio de la llamada, como Meet o Zoom.
// 1 persona: un recuadro · 2: lado a lado (uno encima del otro en celular) · 3–4: 2×2 · 5–6: 3×2 · más: 3 o 4 columnas.
function clasesGrid(total: number) {
  if (total <= 1) return 'grid-cols-1'
  if (total === 2) return 'grid-cols-1 md:grid-cols-2'
  if (total <= 4) return 'grid-cols-2'
  if (total <= 6) return 'grid-cols-2 lg:grid-cols-3'
  return 'grid-cols-3 xl:grid-cols-4'
}

// US-09: la cuadrícula se reorganiza según el número de personas sin deformar los videos.
export function CuadriculaVideos({
  participantes,
  principalId = null,
  avisoSolo = true,
  fijadoId = null,
  onFijar,
}: {
  participantes: Participante[]
  principalId?: string | null
  avisoSolo?: boolean // si es false, quien usa el componente muestra el aviso «Estás solo por ahora»
  fijadoId?: string | null // Sprint 6: persona fijada por mí
  onFijar?: (id: string | null) => void
}) {
  if (participantes.length === 0) return null
  // Fijar solo tiene sentido con dos o más personas. Tocar al fijado lo suelta.
  const fijar = (id: string) => (onFijar && participantes.length > 1 ? () => onFijar(id === fijadoId ? null : id) : undefined)
  const principal = principalId ? participantes.find((p) => p.id === principalId) : undefined

  // US-14: quien presenta (o la persona fijada, Sprint 6) ocupa casi todo el espacio y los demás quedan en una fila pequeña debajo.
  if (principal) {
    const resto = participantes.filter((p) => p.id !== principal.id)
    return (
      <div className="flex h-full min-h-[16rem] flex-col gap-2 sm:gap-3">
        <div role="group" aria-label={principal.pantalla ? 'Pantalla compartida' : 'Participante fijado'} className="min-h-0 flex-1">
          <VideoRecuadro stream={principal.stream} nombre={principal.nombre} camara={principal.camara} microfono={principal.microfono} local={principal.local} presentando={!!principal.pantalla} fijado={principal.id === fijadoId} onFijar={fijar(principal.id)} llenar />
        </div>
        {resto.length > 0 && (
          <div
            role="group"
            aria-label="Otros participantes de la videollamada"
            className="grid h-24 shrink-0 auto-cols-[minmax(0,10rem)] grid-flow-col justify-center gap-2 sm:h-32 sm:auto-cols-[minmax(0,14rem)] sm:gap-3"
          >
            {resto.map((p) => (
              <VideoRecuadro key={p.id} stream={p.stream} nombre={p.nombre} camara={p.camara} microfono={p.microfono} local={p.local} presentando={!!p.pantalla} onFijar={fijar(p.id)} llenar />
            ))}
          </div>
        )}
      </div>
    )
  }
  const soloYo = participantes.length === 1 && participantes[0].local

  return (
    <div className="flex h-full min-h-[16rem] flex-col">
      <div
        role="group"
        aria-label="Participantes de la videollamada"
        className={`grid min-h-0 w-full flex-1 auto-rows-fr gap-2 sm:gap-3 ${clasesGrid(participantes.length)}`}
      >
        {participantes.map((p) => (
          <VideoRecuadro key={p.id} stream={p.stream} nombre={p.nombre} camara={p.camara} microfono={p.microfono} local={p.local} onFijar={fijar(p.id)} llenar />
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