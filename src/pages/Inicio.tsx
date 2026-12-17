import { useLocation } from 'react-router-dom'
import { BotonEnlace } from '../components/Boton'
import Mensaje from '../components/Mensaje'
import { useSesion } from '../context/SesionContexto'

const funciones = [
  {
    titulo: 'Chat en tiempo real',
    texto: 'Habla con tu grupo y recupera el historial al volver a la sala.',
    icono: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  },
  {
    titulo: 'Audio y video',
    texto: 'Mírense y escúchense mientras resuelven ejercicios.',
    icono: (
      <>
        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
        <rect x="2" y="6" width="14" height="12" rx="2" />
      </>
    ),
  },
  {
    titulo: 'Compartir pantalla',
    texto: 'Presenta tus apuntes o tu código a la sala.',
    icono: (
      <>
        <path d="m9 10 3-3 3 3" />
        <path d="M12 13V7" />
        <rect width="20" height="14" x="2" y="3" rx="2" />
        <path d="M12 17v4" />
        <path d="M8 21h8" />
      </>
    ),
  },
]

function Participante({ nombre, color }: { nombre: string; color: string }) {
  return (
    <div className={`relative flex aspect-[2/1] items-end overflow-hidden rounded-lg p-2 text-white [@media(max-height:720px)]:aspect-[4/1] ${color}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="absolute inset-x-0 top-1/2 mx-auto h-[85%] -translate-y-1/2 text-white/35">
        <circle cx="12" cy="8.5" r="4" />
        <path d="M3.5 23c0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5z" />
      </svg>
      <span className="relative rounded bg-black/40 px-2 py-0.5 text-base">{nombre}</span>
    </div>
  )
}

export default function Inicio() {
  const { state } = useLocation()
  const { usuario } = useSesion()
  const conSesion = !!usuario && usuario.usuario !== ''
  return (
    <div className="flex flex-1 flex-col">
      <section className="flex flex-1 items-center bg-superficie-suave">
        <div className={`mx-auto grid w-full max-w-[1800px] items-center gap-8 px-4 py-6 md:px-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12 [@media(max-height:720px)]:py-3`}>
          <div className="flex flex-col gap-5">
            {state?.cuentaEliminada && <Mensaje tipo="exito">Tu cuenta fue eliminada. Gracias por haber estado en el Salón de Estudio.</Mensaje>}
            <span className="w-fit rounded-full bg-fondo px-3 py-1 text-base text-acento">Para estudiantes que estudian en grupo</span>
            <h1 className={`text-4xl font-semibold leading-tight md:text-5xl xl:[@media(min-height:861px)]:text-6xl [@media(max-height:720px)]:md:text-4xl`}>Tu salón de estudio, en línea y en tiempo real</h1>
            <p className="max-w-2xl text-lg text-texto-secundario md:text-xl">
              Crea una sala, comparte el ID con tu grupo y estudien juntos con chat, audio, video y pantalla compartida. Sin instalar nada.
            </p>
            <div className="flex flex-col gap-3 md:flex-row">
              {conSesion ? (
                <>
                  <BotonEnlace to="/panel">Ir a mis salas</BotonEnlace>
                  <BotonEnlace to="/perfil" tipo="secundario">Mi perfil</BotonEnlace>
                </>
              ) : (
                <>
                  <BotonEnlace to="/registro">Crear cuenta gratis</BotonEnlace>
                  <BotonEnlace to="/ingresar" tipo="secundario">Ya tengo cuenta</BotonEnlace>
                </>
              )}
            </div>
          </div>

          <div aria-hidden="true" className="flex w-full max-w-xl flex-col gap-3 justify-self-end rounded-2xl border border-borde bg-fondo p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="text-lg font-medium">Cálculo multivariado</p>
              <span className="rounded-full bg-acento px-3 py-0.5 text-base text-white">Anfitrión</span>
            </div>
            <p className="text-base text-texto-secundario">ID de sala: MAT-4821 · 4 participantes conectados</p>
            <div className="grid grid-cols-2 gap-3">
              <Participante nombre="Ana" color="bg-primario" />
              <Participante nombre="Camilo" color="bg-acento" />
              <Participante nombre="Sofía" color="bg-primario-oscuro" />
              <Participante nombre="Tú" color="bg-texto-secundario" />
            </div>
            <p className={`text-center text-base text-texto-secundario [@media(max-height:720px)]:hidden`}>Así se ve una sala en tu Panel</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-funciones" className="bg-fondo">
        <div className={`mx-auto w-full max-w-[1800px] px-4 py-6 md:px-10 [@media(max-height:720px)]:py-3`}>
          <h2 id="titulo-funciones" className="sr-only">Todo lo que tu grupo necesita</h2>
          <ul className="grid gap-4 md:grid-cols-3 md:gap-8">
            {funciones.map((f) => (
              <li key={f.titulo} className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-superficie">
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {f.icono}
                  </svg>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-medium">{f.titulo}</h3>
                  <p className="text-base text-texto-secundario">{f.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
