import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import AvatarUsuario from './AvatarUsuario'
import Boton, { BotonEnlace } from './Boton'
import SelectorTema from './SelectorTema'
import { useSesion } from '../context/SesionContexto'

const claseNav =
  'flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold text-texto hover:bg-superficie focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2'

// Enlace del encabezado: botón suave, con fondo gris cuando es la página actual.
function EnlaceNav({
  to,
  activo,
  etiqueta,
  children,
}: {
  to: string
  activo: boolean
  etiqueta?: string
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      aria-label={etiqueta}
      aria-current={activo ? 'page' : undefined}
      className={`${claseNav} ${activo ? 'bg-superficie' : ''}`}
    >
      {children}
    </Link>
  )
}

function IconoAyuda() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 text-enlace"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}

// Encabezado público (mapa del sitio): logo + Ingresar/Registrarse, o la navegación de quien ya entró.
// En celular las acciones se esconden detrás del botón de menú (44 px de área táctil).
export default function Encabezado({ ancho = 'max-w-7xl md:px-16' }: { ancho?: string }) {
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()
  const { usuario, cerrarSesion } = useSesion()
  const navigate = useNavigate()
  const [rutaAnterior, setRutaAnterior] = useState(pathname)
  if (pathname !== rutaAnterior) {
    setRutaAnterior(pathname)
    setAbierto(false)
  }

  function salir() {
    cerrarSesion()
    navigate('/ingresar', { state: { cerradaSesion: true } })
  }

  const nombre = usuario?.nombres.trim().split(' ')[0] ?? ''
  const primerNombre = nombre.charAt(0).toUpperCase() + nombre.slice(1)
  const enSalas = pathname === '/panel' || pathname.startsWith('/sala')

  const enlaces = usuario ? (
    <>
      <EnlaceNav to="/panel" activo={enSalas}>Mis salas</EnlaceNav>
      <SelectorTema />
      <EnlaceNav to="/ayuda" activo={pathname === '/ayuda'}>
        <IconoAyuda />
        Ayuda
      </EnlaceNav>
      <EnlaceNav to="/perfil" activo={pathname === '/perfil'} etiqueta={`Mi perfil, ${primerNombre}`}>
        <AvatarUsuario avatar={usuario.avatar} />
        <span className="max-w-[9rem] truncate">{primerNombre}</span>
      </EnlaceNav>
      <Boton tipo="secundario" onClick={salir}>
        Cerrar sesión
      </Boton>
    </>
  ) : (
    <>
      <SelectorTema />
      <EnlaceNav to="/ayuda" activo={pathname === '/ayuda'}>
        <IconoAyuda />
        Ayuda
      </EnlaceNav>
      {pathname !== '/ingresar' && <BotonEnlace to="/ingresar" tipo="secundario">Ingresar</BotonEnlace>}
      {pathname !== '/registro' && <BotonEnlace to="/registro">Registrarse</BotonEnlace>}
    </>
  )

  return (
    <header className="border-b border-superficie bg-fondo">
      <div className={`mx-auto flex w-full ${ancho} items-center justify-between px-4 py-3 md:py-4`}>
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-2 md:flex">
          {enlaces}
        </nav>
        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-lg border border-borde md:hidden focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={abierto}
          aria-controls="menu-movil"
          onClick={() => setAbierto((v) => !v)}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {abierto ? (
              <>
                <line x1="6" x2="18" y1="6" y2="18" />
                <line x1="18" x2="6" y1="6" y2="18" />
              </>
            ) : (
              <>
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>
      {abierto && (
        <nav id="menu-movil" aria-label="Principal" className="flex flex-col gap-2 border-t border-superficie px-4 py-4 md:hidden">
          {enlaces}
        </nav>
      )}
    </header>
  )
}
