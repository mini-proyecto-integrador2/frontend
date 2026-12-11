import { useCallback, useEffect, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import type { Socket } from 'socket.io-client'
import { emitir } from '../services/tiempoReal'
import type { Autor } from '../services/tiempoReal'

// US-09 y US-12: videollamada P2P (malla) entre los participantes de la sala.
// El servidor (backend-realtime) solo retransmite la señalización: rtc:config, rtc:unirse, rtc:salir,
// rtc:estado, rtc:oferta, rtc:respuesta y rtc:candidato. Ver docs/eventos-tiempo-real.md en backend-realtime.

export type EstadoLlamada = 'inactiva' | 'pidiendo-permisos' | 'conectando' | 'en-llamada' | 'error'

export type ParticipanteVideo = {
  id: string // socket.id del participante en el servidor de tiempo real
  usuario: Autor
  camara: boolean
  microfono: boolean
  pantalla: boolean // está compartiendo pantalla (US-14)
  stream: MediaStream | null
}

type ResumenServidor = { id: string; usuario: Autor; camara: boolean; microfono: boolean; pantalla?: boolean }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Escucha = [string, (datos: any) => void]

const MSG_SIN_PERMISOS =
  'No pudimos usar la cámara ni el micrófono. Revisa los permisos del navegador (candado junto a la dirección). ' +
  'Puedes ver y oír a los demás y el chat sigue disponible.'
const MSG_SIN_PANTALLA = 'Tu navegador no permite compartir pantalla.'
const MSG_PANTALLA_ERROR = 'No pudimos compartir la pantalla. Intenta de nuevo.'
const MSG_SOLO_AUDIO = 'No pudimos usar la cámara. Entraste solo con audio.'

// El emisor de video de la conexión: por ahí se cambia la cámara por la pantalla con replaceTrack (sin renegociar).
function emisorDeVideo(pc: RTCPeerConnection) {
  return pc.getTransceivers().find((t) => t.receiver.track.kind === 'video')?.sender
}

async function pedirMedios(): Promise<{ stream: MediaStream | null; aviso: string }> {
  try {
    return { stream: await navigator.mediaDevices.getUserMedia({ video: true, audio: true }), aviso: '' }
  } catch {
    /* se prueba solo con audio */
  }
  try {
    return { stream: await navigator.mediaDevices.getUserMedia({ audio: true }), aviso: MSG_SOLO_AUDIO }
  } catch {
    return { stream: null, aviso: MSG_SIN_PERMISOS }
  }
}

// socketRef: el que devuelve useSalaTiempoReal. conectado: estado === 'conectado' de ese mismo hook.
export function useVideollamada(socketRef: MutableRefObject<Socket | null>, conectado: boolean) {
  const [estado, setEstado] = useState<EstadoLlamada>('inactiva')
  const [error, setError] = useState('')
  const [anuncio, setAnuncio] = useState('') // para una región aria-live: «Ana entró a la videollamada»
  const [local, setLocal] = useState<MediaStream | null>(null)
  const [camaraActiva, setCamaraActiva] = useState(false)
  const [microfonoActivo, setMicrofonoActivo] = useState(false)
  const [remotos, setRemotos] = useState<ParticipanteVideo[]>([])
  const [presentador, setPresentador] = useState<{ id: string; nombre: string } | null>(null) // otra persona presenta
  const [pantallaStream, setPantallaStream] = useState<MediaStream | null>(null) // yo presento
  const [errorPantalla, setErrorPantalla] = useState('')

  const localRef = useRef<MediaStream | null>(null)
  const pantallaRef = useRef<MediaStream | null>(null)
  const iceRef = useRef<RTCIceServer[]>([])
  const peers = useRef(new Map<string, RTCPeerConnection>())
  const pendientes = useRef(new Map<string, RTCIceCandidateInit[]>())
  const escuchas = useRef<Escucha[]>([])
  const activa = useRef(false)

  const enviar = useCallback(
    (evento: string, datos: unknown) => {
      const socket = socketRef.current
      if (socket?.connected) void emitir(socket, evento, datos)
    },
    [socketRef],
  )

  const actualizarRemoto = useCallback((id: string, cambios: Partial<ParticipanteVideo>) => {
    setRemotos((actuales) => {
      const i = actuales.findIndex((r) => r.id === id)
      if (i === -1) {
        if (!cambios.usuario) return actuales
        return [...actuales, { id, usuario: cambios.usuario, camara: false, microfono: false, pantalla: false, stream: null, ...cambios }]
      }
      const copia = [...actuales]
      copia[i] = { ...copia[i], ...cambios }
      return copia
    })
  }, [])

  const cerrarPeer = useCallback((id: string) => {
    peers.current.get(id)?.close()
    peers.current.delete(id)
    pendientes.current.delete(id)
  }, [])

  const crearPeer = useCallback(
    (id: string, usuario: Autor) => {
      const existente = peers.current.get(id)
      if (existente) return existente
      const pc = new RTCPeerConnection({ iceServers: iceRef.current })
      const stream = localRef.current
      const tipos = new Set<string>()
      stream?.getTracks().forEach((t) => {
        pc.addTrack(t, stream)
        tipos.add(t.kind)
      })
      // Sin cámara o sin micrófono propios igual se puede ver y oír a los demás.
      // El video queda en sendrecv aunque no haya cámara: así replaceTrack puede poner la pantalla más tarde.
      for (const tipo of ['audio', 'video'] as const) {
        if (!tipos.has(tipo)) pc.addTransceiver(tipo, { direction: tipo === 'video' ? 'sendrecv' : 'recvonly' })
      }
      // Si ya estoy presentando, quien llega recibe la pantalla y no la cámara.
      const pistaPantalla = pantallaRef.current?.getVideoTracks()[0]
      if (pistaPantalla) void emisorDeVideo(pc)?.replaceTrack(pistaPantalla).catch(() => undefined)
      pc.onicecandidate = (e) => {
        if (e.candidate) enviar('rtc:candidato', { para: id, candidato: e.candidate.toJSON() })
      }
      pc.ontrack = (e) => actualizarRemoto(id, { usuario, stream: e.streams[0] ?? new MediaStream([e.track]) })
      peers.current.set(id, pc)
      return pc
    },
    [enviar, actualizarRemoto],
  )

  // Los candidatos ICE pueden llegar antes que la descripción remota: se guardan y se aplican después.
  const aplicarPendientes = useCallback(async (id: string, pc: RTCPeerConnection) => {
    const lista = pendientes.current.get(id) ?? []
    pendientes.current.delete(id)
    for (const c of lista) await pc.addIceCandidate(c).catch(() => undefined)
  }, [])

  // Apaga cámara y micrófono (el indicador del navegador se apaga) y cierra todas las conexiones.
  const limpiar = useCallback(() => {
    const socket = socketRef.current
    escuchas.current.forEach(([evento, fn]) => socket?.off(evento, fn))
    escuchas.current = []
    peers.current.forEach((pc) => pc.close())
    peers.current.clear()
    pendientes.current.clear()
    localRef.current?.getTracks().forEach((t) => t.stop())
    localRef.current = null
    pantallaRef.current?.getTracks().forEach((t) => {
      t.onended = null
      t.stop()
    })
    pantallaRef.current = null
    setPantallaStream(null)
    setPresentador(null)
    setErrorPantalla('')
    activa.current = false
    setLocal(null)
    setRemotos([])
    setCamaraActiva(false)
    setMicrofonoActivo(false)
  }, [socketRef])

  const unirse = useCallback(async () => {
    const socket = socketRef.current
    if (!socket?.connected || activa.current) return
    activa.current = true
    setError('')
    setEstado('pidiendo-permisos')

    const { stream, aviso } = await pedirMedios()
    if (!activa.current) {
      stream?.getTracks().forEach((t) => t.stop())
      return
    }
    localRef.current = stream
    setLocal(stream)
    const tieneCamara = !!stream?.getVideoTracks().length
    const tieneMicrofono = !!stream?.getAudioTracks().length
    setCamaraActiva(tieneCamara)
    setMicrofonoActivo(tieneMicrofono)
    if (aviso) setError(aviso)

    setEstado('conectando')
    const config = await emitir(socket, 'rtc:config')
    iceRef.current = (config.iceServers as RTCIceServer[] | undefined) ?? []

    const escuchar = (evento: string, fn: Escucha[1]) => {
      socket.on(evento, fn)
      escuchas.current.push([evento, fn])
    }

    // Se registran ANTES de entrar para no perder ningún evento.
    escuchar('rtc:entro', (r: ResumenServidor) => {
      // Quien ya estaba solo espera: la conexión se crea cuando llega la oferta de quien entra.
      actualizarRemoto(r.id, { usuario: r.usuario, camara: r.camara, microfono: r.microfono })
      setAnuncio(`${r.usuario.username} entró a la videollamada`)
    })
    escuchar('rtc:oferta', async (m: { de: string; usuario: Autor; sdp: RTCSessionDescriptionInit }) => {
      try {
        actualizarRemoto(m.de, { usuario: m.usuario })
        const pc = crearPeer(m.de, m.usuario)
        await pc.setRemoteDescription(m.sdp)
        await aplicarPendientes(m.de, pc)
        const respuesta = await pc.createAnswer()
        await pc.setLocalDescription(respuesta)
        enviar('rtc:respuesta', { para: m.de, sdp: respuesta })
      } catch (e) {
        console.error('Error al responder la oferta:', e)
      }
    })
    escuchar('rtc:respuesta', async (m: { de: string; sdp: RTCSessionDescriptionInit }) => {
      const pc = peers.current.get(m.de)
      if (!pc) return
      try {
        await pc.setRemoteDescription(m.sdp)
        await aplicarPendientes(m.de, pc)
      } catch (e) {
        console.error('Error al aplicar la respuesta:', e)
      }
    })
    escuchar('rtc:candidato', async (m: { de: string; candidato: RTCIceCandidateInit }) => {
      const pc = peers.current.get(m.de)
      if (pc?.remoteDescription) await pc.addIceCandidate(m.candidato).catch(() => undefined)
      else pendientes.current.set(m.de, [...(pendientes.current.get(m.de) ?? []), m.candidato])
    })
    escuchar('rtc:estado', (m: { id: string; camara: boolean; microfono: boolean }) => {
      actualizarRemoto(m.id, { camara: m.camara, microfono: m.microfono })
    })
    escuchar('rtc:pantalla', (m: { id: string; usuario: Autor; activa: boolean }) => {
      if (m.id === socket.id) return
      actualizarRemoto(m.id, { usuario: m.usuario, pantalla: m.activa })
      if (m.activa) {
        setPresentador({ id: m.id, nombre: m.usuario.username })
        setAnuncio(`${m.usuario.username} está presentando`)
      } else {
        setPresentador((actual) => (actual?.id === m.id ? null : actual))
        setAnuncio(`${m.usuario.username} dejó de presentar`)
      }
    })
    escuchar('rtc:salio', (m: { id: string; usuario?: Autor }) => {
      setPresentador((actual) => (actual?.id === m.id ? null : actual))
      cerrarPeer(m.id)
      setRemotos((actuales) => actuales.filter((r) => r.id !== m.id))
      if (m.usuario) setAnuncio(`${m.usuario.username} salió de la videollamada`)
    })

    const r = await emitir(socket, 'rtc:unirse', { camara: tieneCamara, microfono: tieneMicrofono })
    if (!r.ok) {
      limpiar()
      setEstado('error')
      setError(r.error?.message ?? 'No pudimos entrar a la videollamada. Intenta de nuevo.')
      return
    }
    setEstado('en-llamada')

    const yaEstaban = (r.participantes as ResumenServidor[] | undefined) ?? []
    // Si alguien ya presentaba, se muestra el modo presentación desde el primer momento.
    const quien = typeof r.presentando === 'string' ? yaEstaban.find((p) => p.id === r.presentando) : undefined
    if (quien) setPresentador({ id: quien.id, nombre: quien.usuario.username })

    // Quien entra envía una oferta a cada persona que ya estaba en la llamada.
    for (const p of yaEstaban) {
      try {
        actualizarRemoto(p.id, { usuario: p.usuario, camara: p.camara, microfono: p.microfono, pantalla: !!p.pantalla })
        const pc = crearPeer(p.id, p.usuario)
        const oferta = await pc.createOffer()
        await pc.setLocalDescription(oferta)
        enviar('rtc:oferta', { para: p.id, sdp: oferta })
      } catch (e) {
        console.error('Error al llamar a un participante:', e)
      }
    }
  }, [socketRef, actualizarRemoto, crearPeer, aplicarPendientes, cerrarPeer, enviar, limpiar])

  const salir = useCallback(async () => {
    const socket = socketRef.current
    if (socket?.connected && activa.current) await emitir(socket, 'rtc:salir')
    limpiar()
    setEstado('inactiva')
  }, [socketRef, limpiar])

  const alternar = useCallback(
    (tipo: 'camara' | 'microfono') => {
      const pistas = tipo === 'camara' ? localRef.current?.getVideoTracks() : localRef.current?.getAudioTracks()
      if (!pistas?.length) return
      const nuevo = !pistas[0].enabled
      pistas.forEach((p) => {
        p.enabled = nuevo
      })
      const camara = !!localRef.current?.getVideoTracks()[0]?.enabled
      const microfono = !!localRef.current?.getAudioTracks()[0]?.enabled
      setCamaraActiva(camara)
      setMicrofonoActivo(microfono)
      enviar('rtc:estado', { camara, microfono })
    },
    [enviar],
  )
  const alternarCamara = useCallback(() => alternar('camara'), [alternar])
  const alternarMicrofono = useCallback(() => alternar('microfono'), [alternar])

  // US-14: dejar de presentar (botón de la app, «Dejar de compartir» del navegador o tecla Esc).
  const detenerPantalla = useCallback(() => {
    const pantalla = pantallaRef.current
    if (!pantalla) return
    pantallaRef.current = null
    const camara = localRef.current?.getVideoTracks()[0] ?? null // si estaba apagada, vuelve con enabled = false
    peers.current.forEach((pc) => void emisorDeVideo(pc)?.replaceTrack(camara).catch(() => undefined))
    pantalla.getTracks().forEach((t) => {
      t.onended = null
      t.stop()
    })
    setPantallaStream(null)
    enviar('rtc:pantalla', { activa: false })
    setAnuncio('Dejaste de presentar tu pantalla')
  }, [enviar])

  // US-14: empezar a presentar. El servidor decide si nadie más presenta; la llamada no se corta.
  const iniciarPantalla = useCallback(async () => {
    const socket = socketRef.current
    if (!socket?.connected || !activa.current || pantallaRef.current) return
    setErrorPantalla('')
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setErrorPantalla(MSG_SIN_PANTALLA)
      return
    }
    const r = await emitir(socket, 'rtc:pantalla', { activa: true })
    if (!r.ok) {
      setErrorPantalla(r.error?.message ?? MSG_PANTALLA_ERROR)
      return
    }
    let captura: MediaStream
    try {
      captura = await navigator.mediaDevices.getDisplayMedia({ video: true })
    } catch (e) {
      enviar('rtc:pantalla', { activa: false })
      // Si la persona cancela el diálogo no es un error.
      if (!(e instanceof DOMException && e.name === 'NotAllowedError')) setErrorPantalla(MSG_PANTALLA_ERROR)
      return
    }
    const pista = captura.getVideoTracks()[0]
    if (!activa.current || !pista) {
      captura.getTracks().forEach((t) => t.stop())
      enviar('rtc:pantalla', { activa: false })
      return
    }
    pantallaRef.current = captura
    pista.onended = () => detenerPantalla()
    peers.current.forEach((pc) => void emisorDeVideo(pc)?.replaceTrack(pista).catch(() => undefined))
    setPantallaStream(captura)
    setAnuncio('Estás presentando tu pantalla')
  }, [socketRef, enviar, detenerPantalla])

  useEffect(() => {
    if (!pantallaStream) return
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') detenerPantalla()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [pantallaStream, detenerPantalla])

  // Si se cae la conexión con la sala, el servidor saca al usuario de la llamada: se cierra todo y se avisa.
  useEffect(() => {
    if (!conectado && activa.current) {
      limpiar()
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEstado('inactiva')
      setError('Se perdió la conexión con la sala. Cuando vuelva, únete otra vez a la videollamada.')
    }
  }, [conectado, limpiar])

  // Al salir de la pantalla de la sala se apagan cámara y micrófono.
  useEffect(() => () => limpiar(), [limpiar])

  return {
    estado,
    error,
    anuncio,
    local,
    camaraActiva,
    microfonoActivo,
    remotos,
    presentador,
    pantallaStream,
    errorPantalla,
    pantallaSoportada: typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia,
    iniciarPantalla,
    detenerPantalla,
    unirse,
    salir,
    alternarCamara,
    alternarMicrofono,
  }
}
