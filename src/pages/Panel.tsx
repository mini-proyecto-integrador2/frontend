import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Boton, { BotonEnlace } from '../components/Boton'
import BotonCopiarId from '../components/BotonCopiarId'
import Carga from '../components/Carga'
import Mensaje from '../components/Mensaje'
import UnirseSala from '../components/UnirseSala'
import { useSesion } from '../context/SesionContexto'
import { useLlamada } from '../context/LlamadaContexto'
import { listarMisSalas } from '../services/api'
import type { Sala } from '../services/api'

export default function Panel() {
  const { usuario } = useSesion()
  const { state } = useLocation()
  const nombre = usuario?.nombres.trim().split(' ')[0] ?? ''
  const primerNombre = nombre.charAt(0).toUpperCase() + nombre.slice(1)

  const { salaActiva, video } = useLlamada()
  const salaEnLlamada = video.estado === 'en-llamada' ? (salaActiva?.id ?? null) : null // Sprint 6: «En llamada ahora»
  const [salas, setSalas] = useState<Sala[] | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setSalas(await listarMisSalas())
    } catch {
      setError('No pudimos cargar tus salones. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargar()
  }, [cargar])

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 md:px-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-texto sm:text-3xl">
            {primerNombre ? `Hola, ${primerNombre}` : 'Hola'}
          </h1>
          <p className="mt-1 text-base text-texto-secundario">
            Desde aquí entras a tus salones de estudio, creas uno nuevo o te unes con un ID.
          </p>
        </div>
        <BotonEnlace to="/salas/nueva" className="w-full shrink-0 gap-2 whitespace-nowrap sm:w-auto">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Crear sala
        </BotonEnlace>
      </div>

      {state?.salaEliminada && (
        <div className="mt-4">
          <Mensaje tipo="exito">Sala «{state.salaEliminada}» eliminada. Se avisó a los participantes conectados.</Mensaje>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
        <UnirseSala />

        <div className="flex flex-col gap-3 rounded-xl border border-borde bg-fondo p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-texto">Tus salones</h2>

          {cargando && <Carga texto="Cargando tus salones..." className="justify-center py-6" />}

          {!cargando && error && (
            <div className="flex flex-col gap-4">
              <Mensaje tipo="error">{error}</Mensaje>
              <Boton type="button" tipo="secundario" className="w-full sm:w-auto" onClick={() => void cargar()}>
                Reintentar
              </Boton>
            </div>
          )}

          {!cargando && !error && salas && salas.length === 0 && (
            <div className="rounded-xl bg-superficie-suave px-6 py-10 text-center">
              <p className="font-bold text-texto">Aún no tienes salones de estudio.</p>
              <p className="mt-1 text-base text-texto-secundario">
                Crea una sala y compártele el ID a tus compañeros, o únete a una con el ID que te compartan.
              </p>
            </div>
          )}

          {!cargando && !error && salas && salas.length > 0 && (
            <>
              <ul className="flex flex-col gap-3">
                {salas.map((s) => (
                  <li
                    key={s.id}
                    className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${salaEnLlamada === s.id ? 'border-2 border-exito' : 'border-borde'}`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-titulo text-lg font-semibold text-texto">{s.nombre}</p>
                        {salaEnLlamada === s.id && (
                          <span className="flex items-center gap-1.5 rounded-full bg-exito-fondo px-2.5 py-0.5 text-sm font-semibold text-exito-texto">
                            <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-exito" />
                            En llamada ahora
                          </span>
                        )}
                      </div>
                      <p className="text-base text-texto-secundario">
                        ID: {s.id} · {s.esCreador === false ? 'Invitado' : 'Anfitrión'}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
                      <BotonCopiarId
                        id={s.id}
                        className="w-full sm:w-auto"
                        onCopiado={() => setAviso('ID copiado al portapapeles.')}
                        onError={() => setAviso('')}
                      />
                      <BotonEnlace
                        to={`/sala/${s.id}`}
                        className="w-full sm:w-auto"
                        aria-label={salaEnLlamada === s.id ? `Volver a la llamada de la sala ${s.nombre}` : `Entrar a la sala ${s.nombre}`}
                      >
                        {salaEnLlamada === s.id ? 'Volver a la llamada' : 'Entrar'}
                      </BotonEnlace>
                    </div>
                  </li>
                ))}
              </ul>
              <div role="status" aria-live="polite">
                {aviso && <Mensaje tipo="exito">{aviso}</Mensaje>}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
