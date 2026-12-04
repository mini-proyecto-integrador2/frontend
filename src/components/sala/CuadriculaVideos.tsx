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
  if (total <= 1) return 'mx-auto max-w-3xl grid-cols-1'
  if (total === 2) return 'grid-cols-1 md:grid-cols-2'
  if (total <= 4) return 'grid-cols-2'
  return 'grid-cols-2 lg:grid-cols-3'
}

// US-09: la cuadrícula se reorganiza según el número de personas sin deformar los videos.
export function CuadriculaVideos({ participantes }: { participantes: Participante[] }) {
  if (participantes.length === 0) return null
  const soloYo = participantes.length === 1 && participantes[0].local

  return (
    <div>
      <div
        role="group"
        aria-label="Participantes de la videollamada"
        className={`grid w-full gap-3 sm:gap-4 ${clasesGrid(participantes.length)}`}
      >
        {participantes.map((p) => (
          <VideoRecuadro key={p.id} stream={p.stream} nombre={p.nombre} camara={p.camara} microfono={p.microfono} local={p.local} />
        ))}
      </div>
      {soloYo && (
        <p className="mt-3 text-center text-sm text-texto-secundario">
          Estás solo por ahora. Comparte el ID de la sala para que tus compañeros se unan.
        </p>
      )}
    </div>
  )
}