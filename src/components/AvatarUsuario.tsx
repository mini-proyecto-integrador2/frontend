import { AVATARES } from './SelectorAvatar'
import type { AvatarId } from './SelectorAvatar'

// Círculo con la letra y el color del avatar que la persona eligió. Es decorativo: el nombre va en el texto.
export default function AvatarUsuario({ avatar, className = 'size-8' }: { avatar: AvatarId; className?: string }) {
  const a = AVATARES.find((x) => x.id === avatar) ?? AVATARES[0]
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: a.color }}
      className={`flex shrink-0 items-center justify-center rounded-full font-titulo text-sm font-semibold text-black ${className}`}
    >
      {a.nombre}
    </span>
  )
}
