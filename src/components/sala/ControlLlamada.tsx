import type { ComponentProps, ReactNode } from 'react'

type Estado = 'activo' | 'apagado' | 'presentando'

// Control de la barra de la videollamada (componente «Control de llamada» del prototipo de Figma):
// ícono arriba y texto abajo. El estado se ve por color, por el ícono y por el texto (no solo por color).
const base =
  'flex min-h-[4.5rem] min-w-[7.5rem] flex-col items-center justify-center gap-1 rounded-lg border-2 px-3 py-2 text-sm font-semibold transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro focus-visible:ring-offset-2 ' +
  'disabled:cursor-not-allowed disabled:border-borde disabled:bg-superficie disabled:text-texto-secundario'

const estados: Record<Estado, string> = {
  activo: 'border-primario bg-fondo text-primario hover:bg-superficie',
  apagado: 'border-error bg-error-fondo text-error hover:brightness-95',
  presentando: 'border-primario bg-primario text-white hover:bg-primario-oscuro',
}

type Props = Omit<ComponentProps<'button'>, 'children'> & { icono: ReactNode; etiqueta: string; estado?: Estado }

export function ControlLlamada({ icono, etiqueta, estado = 'activo', className = '', ...props }: Props) {
  return (
    <button type="button" className={`${base} ${estados[estado]} ${className}`} {...props}>
      {icono}
      <span>{etiqueta}</span>
    </button>
  )
}
