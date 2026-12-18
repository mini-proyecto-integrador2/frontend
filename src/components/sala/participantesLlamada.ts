import type { useVideollamada } from '../../hooks/useVideoLLamada'
import type { Participante } from './CuadriculaVideos'

type Video = ReturnType<typeof useVideollamada>

// Lista de recuadros de la llamada (yo + los demás) y quién va en grande. La usan la sala y la mini ventana.
export function participantesDeLlamada(video: Video, fijadoId: string | null = null) {
  const participantes: Participante[] = [
    ...(video.local
      ? [
          {
            id: 'local',
            nombre: 'Tú',
            // Mientras presento, mi recuadro muestra lo que comparto.
            stream: video.pantallaStream ?? video.local,
            camara: video.pantallaStream ? true : video.camaraActiva,
            microfono: video.microfonoActivo,
            local: true,
            pantalla: video.pantallaStream !== null,
          },
        ]
      : []),
    ...video.remotos.map((r) => ({
      id: r.id,
      nombre: r.usuario.username,
      stream: r.stream,
      // Quien presenta siempre muestra video (aunque su cámara esté apagada).
      camara: r.camara || r.id === video.presentador?.id,
      microfono: r.microfono,
      pantalla: r.id === video.presentador?.id,
    })),
  ]
  const yoPresento = video.pantallaStream !== null
  // Sprint 6: la persona fijada manda; si no hay, va en grande quien presenta.
  const fijadoValido = fijadoId !== null && participantes.length > 1 && participantes.some((p) => p.id === fijadoId) ? fijadoId : null
  const principalId = fijadoValido ?? (yoPresento ? 'local' : (video.presentador?.id ?? null))
  return { participantes, principalId, yoPresento, fijadoId: fijadoValido }
}
