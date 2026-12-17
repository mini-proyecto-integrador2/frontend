import { descomponer } from './avatares'
import type { AvatarId } from './avatares'

// Dibujos de los avatares: 3 mujeres y 3 hombres, cada uno con 5 tonos de piel.
// Son decorativos (aria-hidden): el nombre accesible lo da quien los usa.
const PELO = '#111827'
const TRAZO = '#111827'

function Cuerpo({ piel }: { piel: string }) {
  return (
    <>
      <path d="M12 64 Q12 46 32 46 Q52 46 52 64Z" fill={piel} />
      <path d="M27 42 V47 M37 42 V47" stroke={piel} strokeWidth="7" />
      <ellipse cx="32" cy="33" rx="12.5" ry="14" fill={piel} />
    </>
  )
}

// Ojos y boca. Ellas llevan pestañas; ellos, cejas marcadas.
function Rasgos({ mujer }: { mujer: boolean }) {
  return (
    <>
      <circle cx="27" cy="33" r="1.8" fill={TRAZO} stroke="none" />
      <circle cx="37" cy="33" r="1.8" fill={TRAZO} stroke="none" />
      {mujer ? (
        <path d="M24.6 31.6 L22.8 30.4 M39.4 31.6 L41.2 30.4" strokeWidth="1.6" />
      ) : (
        <path d="M23.5 29.2 H30 M34 29.2 H40.5" strokeWidth="2" />
      )}
      <path d="M27.5 39.5 Q32 43 36.5 39.5" />
    </>
  )
}

const RIZOS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * 2 * Math.PI
  return { x: 32 + 21 * Math.cos(a), y: 26 + 21 * Math.sin(a) }
})

function Barba() {
  return <path d="M19.5 35 Q20 47.5 32 48 Q44 47.5 44.5 35 Q41 44.5 32 44.5 Q23 44.5 19.5 35Z" fill={PELO} />
}

function Figura({ estilo, piel }: { estilo: string; piel: string }) {
  switch (estilo) {
    case 'm1':
    case 'h1':
      return (
        <>
          <g fill={PELO}>
            {RIZOS.map((p, i) => (
              <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={estilo === 'm1' ? 6.2 : 5.2} />
            ))}
            <circle cx="32" cy="26" r={estilo === 'm1' ? 21 : 19.5} />
          </g>
          <Cuerpo piel={piel} />
          <path d="M19.5 30 Q20 18 32 17.5 Q44 18 44.5 30 Q42 24 38 23 Q35 25.5 32 25.5 Q29 25.5 26 23 Q22 24 19.5 30Z" fill={PELO} stroke={PELO} />
          {estilo === 'h1' && <Barba />}
          <Rasgos mujer={estilo === 'm1'} />
        </>
      )
    case 'm2':
      return (
        <>
          <path d="M16 46 V28 Q16 10 32 10 Q48 10 48 28 V46Z" fill={PELO} />
          <Cuerpo piel={piel} />
          <path d="M19 30 Q20 15 32 15 Q44 15 45 30 Q38 22 19 30Z" fill={PELO} />
          <Rasgos mujer />
        </>
      )
    case 'm3':
      return (
        <>
          <circle cx="32" cy="9" r="6" fill={PELO} />
          <Cuerpo piel={piel} />
          <path d="M18 31 Q19 14 32 14 Q45 14 46 31 Q38 22 18 31Z" fill={PELO} />
          <Rasgos mujer />
        </>
      )
    case 'h2':
      return (
        <>
          <Cuerpo piel={piel} />
          <path d="M19 30 Q19 15 32 15 Q45 15 45 30 Q38 22 19 30Z" fill={PELO} />
          <circle cx="27" cy="33" r="4.6" />
          <circle cx="37" cy="33" r="4.6" />
          <path d="M31.6 33 H32.4" />
          <circle cx="27" cy="33" r="1.5" fill={TRAZO} stroke="none" />
          <circle cx="37" cy="33" r="1.5" fill={TRAZO} stroke="none" />
          <path d="M28 40 Q32 43 36 40" />
        </>
      )
    default:
      return (
        <>
          <Cuerpo piel={piel} />
          <path d="M19 30 Q19 15 32 15 Q45 15 45 30 Q38 22 19 30Z" fill={PELO} />
          <Barba />
          <Rasgos mujer={false} />
        </>
      )
  }
}

export default function DibujoAvatar({ id, className = 'h-[85%] w-[85%]' }: { id: AvatarId; className?: string }) {
  const { estilo, tono } = descomponer(id)
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="-2 -5 68 70"
      fill="none"
      stroke={TRAZO}
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      className={className}
    >
      <Figura estilo={estilo.id} piel={tono.color} />
    </svg>
  )
}
