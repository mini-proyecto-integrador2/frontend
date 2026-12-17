import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth'
import Boton from '../components/Boton'
import AyudaCampos from '../components/AyudaCampos'
import Campo from '../components/Campo'
import Carga from '../components/Carga'
import LogoGoogle from '../components/LogoGoogle'
import Mensaje from '../components/Mensaje'
import { useSesion } from '../context/SesionContexto'
import { ingresarConGoogle } from '../services/googleAuth'
import { auth } from '../services/firebase'

type Errores = { correo?: string; contrasena?: string }

const MSG_CREDENCIALES =
  'Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.'
const MSG_GOOGLE =
  'No se pudo continuar con Google. Puedes intentarlo de nuevo o ingresar con tu correo.'
const MSG_MUCHOS_INTENTOS = 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
const MSG_CONEXION =
  'No pudimos iniciar tu sesión. Revisa tu conexión e inténtalo de nuevo.'

const CODIGOS_CREDENCIALES = [
  'auth/invalid-credential',
  'auth/wrong-password',
  'auth/user-not-found',
  'auth/invalid-email',
]

function mensajeDeFirebase(error: unknown): string {
  const codigo = (error as { code?: string } | null)?.code ?? ''
  if (CODIGOS_CREDENCIALES.includes(codigo)) return MSG_CREDENCIALES
  if (codigo === 'auth/too-many-requests') return MSG_MUCHOS_INTENTOS
  return MSG_CONEXION
}

export default function Ingresar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { errorSesion } = useSesion()
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [banner, setBanner] = useState('')
  const [cargando, setCargando] = useState(false)
  const [textoCarga, setTextoCarga] = useState('Iniciando sesión...')
  const [sesionCerrada, setSesionCerrada] = useState(
    Boolean((location.state as { cerradaSesion?: boolean } | null)?.cerradaSesion),
  )
  const [intentado, setIntentado] = useState(false)
  const [recuperando, setRecuperando] = useState(false)
  const [enlaceEnviado, setEnlaceEnviado] = useState(false)
  const titulo = useRef<HTMLHeadingElement>(null)

  function cambiarModo(recuperar: boolean) {
    setRecuperando(recuperar)
    setEnlaceEnviado(false)
    setBanner('')
    setErrores({})
    // Mueve el foco al título nuevo para que el lector de pantalla anuncie el cambio.
    setTimeout(() => titulo.current?.focus(), 0)
  }

  async function recuperar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (cargando) return
    setEnlaceEnviado(false)
    setBanner('')
    if (!correo.trim()) {
      setErrores({ correo: 'Escribe tu correo.' })
      document.getElementById('ingresar-correo')?.focus()
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setErrores({ correo: 'Escribe un correo válido, por ejemplo nombre@correounivalle.edu.co.' })
      document.getElementById('ingresar-correo')?.focus()
      return
    }
    setErrores({})
    setTextoCarga('Enviando el enlace...')
    setCargando(true)
    try {
      await sendPasswordResetEmail(auth, correo.trim())
      setEnlaceEnviado(true)
    } catch (error) {
      const codigo = (error as { code?: string } | null)?.code ?? ''
      // Por seguridad no se revela si el correo está registrado o no.
      if (codigo === 'auth/user-not-found') setEnlaceEnviado(true)
      else if (codigo === 'auth/too-many-requests') setBanner(MSG_MUCHOS_INTENTOS)
      else if (codigo === 'auth/invalid-email') setErrores({ correo: 'Escribe un correo válido, por ejemplo nombre@correounivalle.edu.co.' })
      else setBanner(MSG_CONEXION)
    } finally {
      setCargando(false)
    }
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (cargando) return
    setSesionCerrada(false)
    setIntentado(true)

    const e: Errores = {}
    if (!correo.trim()) e.correo = 'Escribe tu correo.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      e.correo = 'Escribe un correo válido, por ejemplo nombre@correounivalle.edu.co.'
    }
    if (!contrasena) e.contrasena = 'Escribe tu contraseña.'

    setBanner('')
    if (e.correo || e.contrasena) {
      setErrores(e)
      document.getElementById(e.correo ? 'ingresar-correo' : 'ingresar-contrasena')?.focus()
      return
    }

    setErrores({})
    setTextoCarga('Iniciando sesión...')
    setCargando(true)
    try {
      await signInWithEmailAndPassword(auth, correo.trim(), contrasena)
      navigate('/panel')
    } catch (error) {
      setBanner(mensajeDeFirebase(error))
      document.getElementById('ingresar-correo')?.focus()
    } finally {
      setCargando(false)
    }
  }

  async function continuarConGoogle() {
    if (cargando) return
    setSesionCerrada(false)
    setErrores({})
    setBanner('')
    setTextoCarga('Conectando con Google...')
    setCargando(true)
    const ok = await ingresarConGoogle()
    setCargando(false)
    if (ok) navigate('/panel')
    else setBanner(MSG_GOOGLE)
  }

  const bannerVisible = banner || (!intentado ? errorSesion : '')

  return (
    <section className="mx-auto w-full max-w-lg px-4 py-4">
      <div className="rounded-xl border border-borde bg-white p-6">
        {recuperando ? (
          <>
        <div className="flex items-center gap-1">
          <h1 ref={titulo} tabIndex={-1} className="text-2xl font-bold text-texto focus:outline-none sm:text-3xl">Recupera tu contraseña</h1>
          <AyudaCampos />
        </div>
        <p className="mt-2 text-base text-texto-secundario">
          Escribe tu correo y te enviamos un enlace para crear una contraseña nueva.
        </p>

        <form onSubmit={recuperar} noValidate className="mt-4 flex flex-col gap-4">
          {banner && <Mensaje tipo="error">{banner}</Mensaje>}
          {enlaceEnviado && (
            <Mensaje tipo="exito">
              Si el correo está registrado, te enviamos un enlace para cambiar tu contraseña. Revisa también la carpeta de spam.
            </Mensaje>
          )}

          <Campo
            id="ingresar-correo"
            type="email"
            label="Correo *"
            placeholder="nombre@correounivalle.edu.co"
            autoComplete="email"
            aria-required="true"
            value={correo}
            onChange={(e) => {
              setCorreo(e.target.value)
              if (errores.correo) setErrores((x) => ({ ...x, correo: undefined }))
            }}
            error={errores.correo}
          />

          <div className="flex flex-col gap-4">
            <Boton type="submit" tipo="primario" className="w-full" disabled={cargando}>
              Enviar enlace
            </Boton>
            {cargando && <Carga texto={textoCarga} className="justify-center" />}
            <Boton type="button" tipo="secundario" className="w-full" onClick={() => cambiarModo(false)}>
              Volver a ingresar
            </Boton>
          </div>
        </form>
          </>
        ) : (
          <>
        <div className="flex items-center gap-1">
          <h1 ref={titulo} tabIndex={-1} className="text-2xl font-bold text-texto focus:outline-none sm:text-3xl">Inicia sesión</h1>
          <AyudaCampos />
        </div>
        <p className="mt-2 text-base text-texto-secundario">
          Ingresa con tu correo o con tu cuenta de Google.
        </p>

        <form onSubmit={enviar} noValidate className="mt-4 flex flex-col gap-4">
          {sesionCerrada && !bannerVisible && (
            <Mensaje tipo="exito">
              Cerraste sesión correctamente. Tus datos privados ya no se muestran.
            </Mensaje>
          )}
          {bannerVisible && <Mensaje tipo="error">{bannerVisible}</Mensaje>}

          <Campo
            id="ingresar-correo"
            type="email"
            label="Correo *"
            placeholder="nombre@correounivalle.edu.co"
            autoComplete="email"
            aria-required="true"
            value={correo}
            onChange={(e) => {
              setCorreo(e.target.value)
              if (errores.correo) setErrores((x) => ({ ...x, correo: undefined }))
            }}
            error={errores.correo}
          />

          <Campo
            id="ingresar-contrasena"
            type="password"
            alternar
            aria-required="true"
            label="Contraseña *"
            placeholder="Tu contraseña"
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => {
              setContrasena(e.target.value)
              if (errores.contrasena) setErrores((x) => ({ ...x, contrasena: undefined }))
            }}
            error={errores.contrasena}
          />

          <button
            type="button"
            onClick={() => cambiarModo(true)}
            className="-mt-2 w-fit rounded font-semibold text-primario underline hover:text-primario-oscuro focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro focus-visible:ring-offset-2"
          >
            ¿Olvidaste tu contraseña?
          </button>

          <div className="flex flex-col gap-4">
            <Boton type="submit" tipo="primario" className="w-full" disabled={cargando}>
              Ingresar
            </Boton>
            {cargando && <Carga texto={textoCarga} className="justify-center" />}

            <div className="flex items-center gap-3 text-base text-texto-secundario">
              <span className="h-px flex-1 bg-borde" aria-hidden="true" />
              <span>o</span>
              <span className="h-px flex-1 bg-borde" aria-hidden="true" />
            </div>

            <Boton
              type="button"
              tipo="secundario"
              className="w-full gap-3"
              disabled={cargando}
              onClick={continuarConGoogle}
            >
              <LogoGoogle />
              Continuar con Google
            </Boton>
          </div>
        </form>

        <p className="mt-4 text-center text-base text-texto-secundario">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="text-primario hover:underline">
            Regístrate
          </Link>
        </p>
          </>
        )}
      </div>
    </section>
  )
}