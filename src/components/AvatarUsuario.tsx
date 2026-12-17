import DibujoAvatar from './DibujoAvatar'
import { descomponer } from './avatares'
import type { AvatarId } from './avatares'

// Círculo con el dibujo y el color del avatar que la persona eligió. Es decorativo: el nombre va en el texto.
export default function AvatarUsuario({ avatar, className = 'size-8' }: { avatar: AvatarId; className?: string }) {
  const { estilo } = descomponer(avatar)
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: estilo.color }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`}
    >
      <DibujoAvatar id={avatar} />
    </span>
  )
}
