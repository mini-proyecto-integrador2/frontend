import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

type Tema = { id?: string; titulo: string; contenido: ReactNode }

const enlace =
  'font-semibold text-primario underline rounded hover:text-primario-oscuro focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro focus-visible:ring-offset-2'

const TEMAS: Tema[] = [
  {
    titulo: 'Crear mi cuenta',
    contenido: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          Entra a <Link to="/registro" className={enlace}>Registrarse</Link>.
        </li>
        <li>Escribe tus nombres, apellidos, nombre de usuario, correo y contraseña, y elige un avatar.</li>
        <li>Pulsa «Crear cuenta». También puedes usar «Continuar con Google».</li>
      </ol>
    ),
  },
  {
    titulo: 'Olvidé mi contraseña',
    contenido: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          En <Link to="/ingresar" className={enlace}>Ingresar</Link> pulsa «¿Olvidaste tu contraseña?».
        </li>
        <li>Escribe tu correo y pulsa «Enviar enlace».</li>
        <li>Abre el correo y sigue el enlace. Si no llega, revisa la carpeta de spam.</li>
      </ol>
    ),
  },
  {
    titulo: 'Crear una sala',
    contenido: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>En tu panel pulsa «+ Crear sala».</li>
        <li>Escribe el nombre de la sala, por ejemplo «Cálculo II – parcial», y pulsa crear.</li>
        <li>La sala tiene un ID. Compártelo con tus compañeros para que se unan.</li>
      </ol>
    ),
  },
  {
    titulo: 'Unirme a una sala',
    contenido: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>Pídele el ID de la sala a quien la creó (por ejemplo, THG-1338).</li>
        <li>En tu panel, escríbelo en «ID de la sala» y pulsa «Unirse».</li>
      </ol>
    ),
  },
  {
    titulo: 'Usar la videollamada y el chat',
    contenido: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Si el navegador pide permiso para la cámara y el micrófono, elige «Permitir».</li>
        <li>Con los botones de abajo puedes silenciar el micrófono, apagar la cámara y compartir pantalla.</li>
        <li>Para escribir en el chat, usa el campo «Escribe un mensaje» y pulsa «Enviar».</li>
        <li>Para irte, pulsa «Salir de la videollamada» (botón rojo).</li>
        <li>Si no se ve o no se oye a nadie, revisa los permisos del navegador y recarga la página.</li>
      </ul>
    ),
  },
  {
    id: 'accesibilidad',
    titulo: 'Accesibilidad y uso con teclado',
    contenido: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Puedes usar toda la aplicación con el teclado: Tab para avanzar, Mayús + Tab para volver, Enter o Espacio para pulsar y Esc para cerrar avisos.</li>
        <li>Al empezar a navegar con Tab aparece «Saltar al contenido», que te lleva directo a lo importante.</li>
        <li>Los campos tienen etiqueta y los errores se explican con texto, no solo con color.</li>
        <li>Los botones de la videollamada tienen nombre y estado para los lectores de pantalla.</li>
      </ul>
    ),
  },
]

export default function Ayuda() {
  const { hash } = useLocation()
  const acc = useRef<HTMLDetailsElement>(null)

  // /ayuda#accesibilidad abre y muestra ese tema.
  useEffect(() => {
    if (hash === '#accesibilidad' && acc.current) {
      acc.current.open = true
      acc.current.scrollIntoView()
    }
  }, [hash])

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-4">
      <div className="rounded-xl border border-borde bg-white p-6">
        <h1 className="text-2xl font-bold text-texto sm:text-3xl">Ayuda</h1>
        <p className="mt-2 text-base text-texto-secundario">
          Elige un tema para ver los pasos.
        </p>

        <div className="mt-4 flex flex-col gap-2">
          {TEMAS.map((t) => (
            <details
              key={t.titulo}
              id={t.id}
              ref={t.id === 'accesibilidad' ? acc : undefined}
              className="group rounded-lg border border-borde bg-superficie-suave"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-2 text-base font-semibold text-texto focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro [&::-webkit-details-marker]:hidden">
                {t.titulo}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-5 shrink-0 text-primario transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </summary>
              <div className="px-4 pb-4 pt-1 text-base text-texto">{t.contenido}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
