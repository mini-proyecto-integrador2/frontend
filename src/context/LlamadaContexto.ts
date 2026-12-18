import { createContext, useContext } from 'react'
import type { useSalaTiempoReal } from '../hooks/useSalaTiempoReal'
import type { useVideollamada } from '../hooks/useVideoLLamada'
import type { Sala } from '../services/tiempoReal'

// Sprint 6: la conexión con la sala y la videollamada viven arriba de las rutas, así que siguen
// vivas cuando la persona vuelve al panel en plena llamada (se ven en la mini ventana flotante).
export type SalaActiva = { id: string; nombre: string }

export type OpcionesSala = {
  onSalaActualizada?: (sala: Sala) => void
  onSalaEliminada?: () => void
}

type Valor = {
  salaActiva: SalaActiva | null
  tiempoReal: ReturnType<typeof useSalaTiempoReal>
  video: ReturnType<typeof useVideollamada>
  // La pantalla de la sala avisa que está abierta (y qué hacer con los eventos de la sala).
  abrirSala: (sala: SalaActiva, opciones?: OpcionesSala, extra?: { unirseALaLlamada?: boolean }) => void
  // La pantalla de la sala se cierra: si no hay llamada, se sale de la sala; si la hay, sigue en la mini ventana.
  soltarSala: (id: string) => void
  // Salir de todo: videollamada y sala.
  terminar: () => Promise<void>
  // Sprint 6: persona fijada (se ve en grande en la sala y en la mini ventana). Solo cambia lo que veo yo.
  fijadoId: string | null
  fijar: (id: string | null) => void
}

export const LlamadaContexto = createContext<Valor | null>(null)

export function useLlamada() {
  const valor = useContext(LlamadaContexto)
  if (!valor) throw new Error('useLlamada debe usarse dentro de LlamadaProvider')
  return valor
}
