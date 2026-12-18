import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useSalaTiempoReal } from '../hooks/useSalaTiempoReal'
import { useVideollamada } from '../hooks/useVideoLLamada'
import { useSesion } from './SesionContexto'
import { LlamadaContexto } from './LlamadaContexto'
import type { OpcionesSala, SalaActiva } from './LlamadaContexto'

export default function LlamadaProvider({ children }: { children: ReactNode }) {
  const { usuario } = useSesion()
  const [salaActiva, setSalaActiva] = useState<SalaActiva | null>(null)
  const opcionesRef = useRef<OpcionesSala>({})

  const tiempoReal = useSalaTiempoReal(salaActiva?.id ?? null, {
    onSalaActualizada: (sala) => {
      setSalaActiva((actual) => (actual && actual.id === sala.id ? { ...actual, nombre: sala.nombre } : actual))
      opcionesRef.current.onSalaActualizada?.(sala)
    },
    onSalaEliminada: () => {
      if (opcionesRef.current.onSalaEliminada) opcionesRef.current.onSalaEliminada()
      else terminarRef.current() // la sala se eliminó mientras la persona estaba en otra pantalla
    },
  })
  const video = useVideollamada(tiempoReal.socketRef, tiempoReal.estado === 'conectado')

  // Sprint 6: fijar participante. Se suelta al salir de la llamada y cuando alguien empieza a presentar,
  // para que la pantalla compartida se vea en grande (luego se puede fijar a otra persona).
  const [fijadoId, setFijadoId] = useState<string | null>(null)
  const presentandoAhora = video.pantallaStream ? 'local' : (video.presentador?.id ?? null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (presentandoAhora) setFijadoId(null)
  }, [presentandoAhora])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (video.estado !== 'en-llamada') setFijadoId(null)
  }, [video.estado])

  const enLlamadaRef = useRef(false)
  useEffect(() => {
    enLlamadaRef.current = video.estado === 'en-llamada' || video.estado === 'conectando' || video.estado === 'pidiendo-permisos'
  }, [video.estado])

  const salaRef = useRef<SalaActiva | null>(null)
  useEffect(() => {
    salaRef.current = salaActiva
  }, [salaActiva])

  const { salir: salirVideo } = video
  const { salir: salirSala } = tiempoReal

  const terminar = useCallback(async () => {
    await salirVideo()
    await salirSala()
    opcionesRef.current = {}
    salaRef.current = null
    setSalaActiva(null)
  }, [salirVideo, salirSala])
  const terminarRef = useRef<() => void>(() => {})
  useEffect(() => {
    terminarRef.current = () => void terminar()
  })

  // Unirse a la videollamada apenas conecte esta sala (cuando se cambió de llamada desde otra sala).
  const unirseAlConectarRef = useRef<string | null>(null)

  const abrirSala = useCallback(
    (sala: SalaActiva, opciones: OpcionesSala = {}, extra: { unirseALaLlamada?: boolean } = {}) => {
      opcionesRef.current = opciones
      if (extra.unirseALaLlamada) unirseAlConectarRef.current = sala.id
      const actual = salaRef.current
      // Si estaba en la llamada de otra sala, primero sale de esa llamada.
      if (actual && actual.id !== sala.id && enLlamadaRef.current) void salirVideo()
      if (actual?.id === sala.id && actual.nombre === sala.nombre) return
      salaRef.current = sala
      setSalaActiva(sala)
    },
    [salirVideo],
  )

  const { unirse: unirseVideo } = video
  useEffect(() => {
    if (tiempoReal.estado !== 'conectado' || !salaActiva || unirseAlConectarRef.current !== salaActiva.id) return
    unirseAlConectarRef.current = null
    void unirseVideo()
  }, [tiempoReal.estado, salaActiva, unirseVideo])

  const soltarSala = useCallback((id: string) => {
    if (salaRef.current?.id !== id) return // es otra sala: la llamada de la mini ventana no se toca
    opcionesRef.current = {}
    if (enLlamadaRef.current) return // sigue en la mini ventana
    salaRef.current = null
    setSalaActiva(null)
  }, [])

  // Al cerrar sesión se sale de la llamada y de la sala.
  useEffect(() => {
    if (!usuario && salaActiva) terminarRef.current()
  }, [usuario, salaActiva])

  const valor = useMemo(
    () => ({ salaActiva, tiempoReal, video, abrirSala, soltarSala, terminar, fijadoId, fijar: setFijadoId }),
    [salaActiva, tiempoReal, video, abrirSala, soltarSala, terminar, fijadoId],
  )
  return <LlamadaContexto.Provider value={valor}>{children}</LlamadaContexto.Provider>
}
