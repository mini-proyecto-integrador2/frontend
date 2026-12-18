import { useEffect, useState } from 'react'

// Sprint 6: tema claro / oscuro / como el sistema. La elección se guarda en este navegador.
export type Tema = 'claro' | 'oscuro' | 'sistema'

const CLAVE = 'salon-tema'
const consulta = '(prefers-color-scheme: dark)'

export function leerTema(): Tema {
  try {
    const t = localStorage.getItem(CLAVE)
    return t === 'claro' || t === 'oscuro' ? t : 'sistema'
  } catch {
    return 'sistema'
  }
}

function aplicar(tema: Tema) {
  const oscuro = tema === 'oscuro' || (tema === 'sistema' && window.matchMedia(consulta).matches)
  document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro'
}

const EVENTO = 'salon-tema-cambio' // mantiene sincronizados los botones (encabezado de escritorio y menú del celular)

export function useTema() {
  const [tema, setTemaLocal] = useState<Tema>(leerTema)

  useEffect(() => {
    const oir = (e: Event) => setTemaLocal((e as CustomEvent<Tema>).detail)
    window.addEventListener(EVENTO, oir)
    return () => window.removeEventListener(EVENTO, oir)
  }, [])

  function setTema(t: Tema) {
    window.dispatchEvent(new CustomEvent<Tema>(EVENTO, { detail: t }))
  }

  useEffect(() => {
    aplicar(tema)
    try {
      if (tema === 'sistema') localStorage.removeItem(CLAVE)
      else localStorage.setItem(CLAVE, tema)
    } catch {
      // Sin almacenamiento (modo privado estricto): el tema dura mientras la pestaña esté abierta.
    }
    if (tema !== 'sistema') return
    const mq = window.matchMedia(consulta)
    const cambio = () => aplicar('sistema')
    mq.addEventListener('change', cambio)
    return () => mq.removeEventListener('change', cambio)
  }, [tema])

  return [tema, setTema] as const
}
