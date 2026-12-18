import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { Outlet, matchPath, useLocation } from 'react-router-dom'
import Encabezado from '../components/Encabezado'
import Pie from '../components/Pie'
import MiniLlamada from '../components/sala/MiniLlamada'

// Título de cada pantalla: WCAG 2.4.2. Cada ruta del mapa del sitio tiene el suyo.
const TITULOS: { ruta: string; titulo: string }[] = [
  { ruta: '/', titulo: 'Inicio' },
  { ruta: '/ingresar', titulo: 'Ingresar' },
  { ruta: '/registro', titulo: 'Registrarse' },
  { ruta: '/ayuda', titulo: 'Ayuda' },
  { ruta: '/accesibilidad', titulo: 'Declaración de accesibilidad' },
  { ruta: '/completar-perfil', titulo: 'Completar perfil' },
  { ruta: '/panel', titulo: 'Panel' },
  { ruta: '/perfil', titulo: 'Perfil' },
  { ruta: '/salas/nueva', titulo: 'Crear sala' },
  { ruta: '/sala/:id', titulo: 'Sala' },
  { ruta: '/base-tecnica', titulo: 'Base técnica' },
]

function tituloDe(pathname: string) {
  const coincide = TITULOS.find((t) => matchPath({ path: t.ruta, end: true }, pathname))
  return coincide ? coincide.titulo : 'Página no encontrada'
}

export default function LayoutBase() {
  const { pathname } = useLocation()
  const contenido = useRef<HTMLElement>(null)

  useEffect(() => {
    document.title = `${tituloDe(pathname)} | Salón de Estudio`
  }, [pathname])

  // Enlace «Saltar al contenido»: mueve el foco al <main> (WCAG 2.4.1).
  function saltar(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault()
    contenido.current?.focus()
    contenido.current?.scrollIntoView()
  }

  // El Inicio usa todo el ancho de la pantalla; el resto de pantallas conserva el ancho de lectura.
  // La sala usa todo el ancho y el alto, como Meet o Zoom: sin pie de página y sin márgenes grandes.
  const esSala = matchPath({ path: '/sala/:id', end: true }, pathname) !== null
  const ancho = pathname === '/' ? 'max-w-[1800px] md:px-10' : esSala ? 'max-w-none md:px-6' : undefined

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        onClick={saltar}
        className="absolute left-2 top-2 z-50 -translate-y-20 rounded-lg bg-primario-oscuro px-4 py-3 font-semibold text-white focus:translate-y-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario focus-visible:ring-offset-2"
      >
        Saltar al contenido
      </a>
      <Encabezado ancho={ancho} />
      <main id="contenido" ref={contenido} tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
        {pathname === '/' || esSala ? (
          <Outlet />
        ) : (
          <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
            <Outlet />
          </div>
        )}
      </main>
      {!esSala && <Pie ancho={ancho} />}
      <MiniLlamada />
    </div>
  )
}
