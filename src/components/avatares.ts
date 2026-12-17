// Un avatar se guarda como texto «estilo-tono», por ejemplo «m1-t4» (persona m1 con el tono de piel 4).
// Los avatares anteriores (A, B, C y D) siguen siendo válidos y se convierten a su equivalente nuevo.

export type AvatarId = string

export const ESTILOS = [
  { id: 'm1', nombre: 'Mujer con afro', color: '#BFDBFE' },
  { id: 'm2', nombre: 'Mujer con pelo largo', color: '#FDE68A' },
  { id: 'm3', nombre: 'Mujer con moño', color: '#BBF7D0' },
  { id: 'h1', nombre: 'Hombre con afro', color: '#FBCFE8' },
  { id: 'h2', nombre: 'Hombre con gafas', color: '#DDD6FE' },
  { id: 'h3', nombre: 'Hombre con barba', color: '#FED7AA' },
] as const

export type EstiloId = (typeof ESTILOS)[number]['id']

export const TONOS = [
  { id: 1, nombre: 'Piel muy clara', color: '#F6D5B8' },
  { id: 2, nombre: 'Piel clara', color: '#E0AC69' },
  { id: 3, nombre: 'Piel trigueña', color: '#C68642' },
  { id: 4, nombre: 'Piel morena', color: '#8D5524' },
  { id: 5, nombre: 'Piel oscura', color: '#5C3A21' },
] as const

export const AVATAR_POR_DEFECTO: AvatarId = 'm1-t4'

// Equivalencia de los avatares antiguos.
const ANTIGUOS: Record<string, AvatarId> = { A: 'm1-t5', B: 'm2-t3', C: 'm3-t1', D: 'h2-t4' }

export function descomponer(id: string): { estilo: (typeof ESTILOS)[number]; tono: (typeof TONOS)[number] } {
  const buscado = ANTIGUOS[id] ?? id
  const [e, t] = buscado.split('-t')
  return {
    estilo: ESTILOS.find((x) => x.id === e) ?? ESTILOS[0],
    tono: TONOS.find((x) => String(x.id) === t) ?? TONOS[3],
  }
}

export function componer(estilo: EstiloId, tono: number): AvatarId {
  return `${estilo}-t${tono}`
}

// Devuelve siempre un avatar válido, aunque el valor guardado sea raro o viejo.
export function avatarValido(valor: string): AvatarId {
  const { estilo, tono } = descomponer(valor)
  return componer(estilo.id, tono.id)
}
