import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import AyudaCampos from '../components/AyudaCampos'
import Boton from '../components/Boton'
import Campo from '../components/Campo'
import Carga from '../components/Carga'
import LogoGoogle from '../components/LogoGoogle'
import Mensaje from '../components/Mensaje'
import SelectorAvatar from '../components/SelectorAvatar'
import { AVATAR_POR_DEFECTO } from '../components/avatares'
import type { AvatarId } from '../components/avatares'
import { ingresarConGoogle } from '../services/googleAuth'
import { auth } from '../services/firebase'
import { ErrorApi, registrarUsuario } from '../services/api'

type NombreCampo = 'nombres' | 'apellidos' | 'usuario' | 'correo' | 'contrasena'
type Errores = Partial<Record<NombreCampo, string>>

const ORDEN: NombreCampo[] = ['nombres', 'apellidos', 'usuario', 'correo', 'contrasena']

const MSG_USUARIO_OCUPADO = 'Ese nombre de usuario ya está en uso. Prueba con otro.'
const MSG_GOOGLE = 'No se pudo continuar con Google. Puedes intentarlo de nuevo o ingresar con tu correo.'
const MSG_CORREO_REGISTRADO =
  'Este correo ya tiene una cuenta. Ingresa con ese correo o usa otro para registrarte.'
const MSG_DATOS_INVALIDOS =
  'Algunos datos no son válidos. Revisa el formulario e inténtalo de nuevo. Todavía no se creó tu cuenta.'
const MSG_SERVIDOR =
  'No pudimos crear tu cuenta en este momento. Revisa tu conexión e inténtalo de nuevo en unos segundos. Lo que escribiste se conserva.'

function validar(v: Record<NombreCampo, string>): Errores {
  const e: Errores = {}
  if (!v.nombres.trim()) e.nombres = 'Escribe tus nombres.'
  if (!v.apellidos.trim()) e.apellidos = 'Escribe tus apellidos.'
  if (!/^[A-Za-z0-9_]{3,20}$/.test(v.usuario)) {
    e.usuario = 'Usa entre 3 y 20 caracteres: letras, números o guion bajo.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correo.trim())) {
    e.correo = 'Escribe un correo válido, por ejemplo nombre@correounivalle.edu.co.'
  }
  if (v.contrasena.length < 8 || !/[A-Za-z]/.test(v.contrasena) || !/\d/.test(v.contrasena)) {
    e.contrasena = 'La contraseña debe tener mínimo 8 caracteres, una letra y un número.'
  }
  return e
}

function enfocarPrimero(errores: Errores) {
  const primero = ORDEN.find((c) => errores[c])
  if (primero) document.getElementById(`registro-${primero}`)?.focus()
}

export default function Registro() {
  const navigate = useNavigate()
  const [valores, setValores] = useState<Record<NombreCampo, string>>({
    nombres: '',
    apellidos: '',
    usuario: '',
    correo: '',
    contrasena: '',
  })
  const [avatar, setAvatar] = useState<AvatarId>(AVATAR_POR_DEFECTO)
  const [errores, setErrores] = useState<Errores>({})
  const [bannerServidor, setBannerServidor] = useState('')
  const [cargando, setCargando] = useState(false)
  const [textoCarga, setTextoCarga] = useState('Creando tu cuenta...')
  const hayErrores = Object.keys(errores).length > 0
  const correoYaRegistrado = errores.correo === MSG_CORREO_REGISTRADO

  function cambiar(campo: NombreCampo, valor: string) {
    setValores((v) => ({ ...v, [campo]: valor }))
    if (errores[campo]) {
      setErrores((e) => {
        const copia = { ...e }
        delete copia[campo]
        return copia
      })
    }
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (cargando) return

    setBannerServidor('')
    const encontrados = validar(valores)
    if (Object.keys(encontrados).length > 0) {
      setErrores(encontrados)
      enfocarPrimero(encontrados)
      return
    }

    setErrores({})
    setCargando(true)
    setTextoCarga('Creando tu cuenta...')

    const correo = valores.correo.trim()
    try {
      await registrarUsuario({
        nombres: valores.nombres.trim(),
        apellidos: valores.apellidos.trim(),
        username: valores.usuario,
        correo,
        contrasena: valores.contrasena,
        avatar,
      })
    } catch (e) {
      setCargando(false)
      if (e instanceof ErrorApi && e.codigo === 'USERNAME_TAKEN') {
        const err = { usuario: MSG_USUARIO_OCUPADO }
        setErrores(err)
        enfocarPrimero(err)
      } else if (e instanceof ErrorApi && e.codigo === 'EMAIL_TAKEN') {
        const err = { correo: MSG_CORREO_REGISTRADO }
        setErrores(err)
        enfocarPrimero(err)
      } else if (e instanceof ErrorApi && e.codigo === 'VALIDATION_ERROR') {
        setBannerServidor(MSG_DATOS_INVALIDOS)
      } else {
        setBannerServidor(MSG_SERVIDOR)
      }
      return
    }

    // La cuenta ya existe: abrimos sesión. onAuthStateChanged carga el perfil.
    try {
      await signInWithEmailAndPassword(auth, correo, valores.contrasena)
      navigate('/panel')
    } catch {
      navigate('/ingresar')
    } finally {
      setCargando(false)
    }
  }

  async function continuarConGoogle() {
    if (cargando) return
    setBannerServidor('')
    setErrores({})
    setTextoCarga('Conectando con Google...')
    setCargando(true)
    const ok = await ingresarConGoogle()
    setCargando(false)
    if (ok) navigate('/panel')
    else setBannerServidor(MSG_GOOGLE)
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-2">
      <div className="rounded-xl border border-borde bg-white px-6 py-5">
        <div className="flex items-center gap-1">
          <h1 className="text-2xl font-bold text-texto sm:text-3xl">Crea tu cuenta</h1>
          <AyudaCampos />
        </div>
        <p className="mt-2 text-base text-texto-secundario">
          Completa tus datos para entrar al Salón de Estudio.
        </p>

        <form onSubmit={enviar} noValidate className="mt-3 grid gap-x-4 gap-y-2 md:grid-cols-2">
          {hayErrores ? (
            <div className="md:col-span-2">
              <Mensaje tipo="error">
                Revisa los campos marcados para continuar. Todavía no se creó tu cuenta.
              </Mensaje>
            </div>
          ) : (
            bannerServidor && (
              <div className="md:col-span-2">
                <Mensaje tipo="error">{bannerServidor}</Mensaje>
              </div>
            )
          )}

          <Campo
            id="registro-nombres"
            label="Nombres *"
            placeholder="Ej.: Camila Andrea"
            autoComplete="given-name"
            aria-required="true"
            value={valores.nombres}
            onChange={(e) => cambiar('nombres', e.target.value)}
            error={errores.nombres}
          />

          <Campo
            id="registro-apellidos"
            label="Apellidos *"
            placeholder="Ej.: Rojas Pérez"
            autoComplete="family-name"
            aria-required="true"
            value={valores.apellidos}
            onChange={(e) => cambiar('apellidos', e.target.value)}
            error={errores.apellidos}
          />

          <Campo
            id="registro-usuario"
            label="Nombre de usuario *"
            placeholder="Ej.: camila_rojas"
            autoComplete="username"
            aria-required="true"
            ayuda="3 a 20 caracteres: letras, números y _ (único)."
            value={valores.usuario}
            onChange={(e) => cambiar('usuario', e.target.value)}
            error={errores.usuario}
          />

          <div className="flex flex-col gap-2">
            <Campo
              id="registro-correo"
              type="email"
              label="Correo institucional *"
              placeholder="nombre@correounivalle.edu.co"
              autoComplete="email"
              aria-required="true"
              value={valores.correo}
              onChange={(e) => cambiar('correo', e.target.value)}
              error={errores.correo}
            />
            {correoYaRegistrado && (
              <p className="text-center text-base text-texto-secundario">
                ¿Es tu cuenta?{' '}
                <Link to="/ingresar" className="text-primario underline">
                  Ir a iniciar sesión
                </Link>
              </p>
            )}
          </div>

          <Campo
            id="registro-contrasena"
            type="password"
            alternar
            label="Contraseña *"
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            aria-required="true"
            ayuda="Mínimo 8 caracteres, con una letra y un número."
            value={valores.contrasena}
            onChange={(e) => cambiar('contrasena', e.target.value)}
            error={errores.contrasena}
          />

          <SelectorAvatar value={avatar} onChange={setAvatar} />

          <div className="flex flex-col gap-4 md:col-span-2">
            <div className="flex flex-col gap-4 md:grid md:grid-cols-2">
              <Boton type="submit" tipo="primario" className="w-full" disabled={cargando}>
                Crear cuenta
              </Boton>

              <div className="flex items-center gap-3 text-base text-texto-secundario md:hidden">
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
            {cargando && <Carga texto={textoCarga} className="justify-center" />}
          </div>
        </form>

        <p className="mt-4 text-center text-base text-texto-secundario">
          ¿Ya tienes cuenta?{' '}
          <Link to="/ingresar" className="text-primario hover:underline">
            Ingresar
          </Link>
        </p>
      </div>
    </section>
  )
}
