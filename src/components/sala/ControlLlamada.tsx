import type { ComponentProps, ReactNode } from 'react'

type Estado = 'activo' | 'apagado' | 'presentando'

// Control de la barra de la videollamada (componente «Control de llamada» del prototipo de Figma):
// ícono y texto en una fila (compacto, para ir flotando sobre el video). En pantallas pequeñas solo el ícono. El estado se ve por color, por el ícono y por el texto (no solo por color).
const base =
  'flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border-2 px-3 py-2 text-sm font-semibold transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-foco focus-visible:ring-offset-2 ' +
  'disabled:cursor-not-allowed disabled:border-borde disabled:bg-superficie disabled:text-texto-secundario'

const estados: Record<Estado, string> = {
  activo: 'border-primario bg-fondo text-enlace hover:bg-superficie',
  apagado: 'border-error bg-error-fondo text-error-texto hover:brightness-95',
  presentando: 'border-primario bg-primario text-white hover:bg-primario-oscuro',
}

type Props = Omit<ComponentProps<'button'>, 'children'> & { icono: ReactNode; etiqueta: string; corta?: string; estado?: Estado }

export function ControlLlamada({ icono, etiqueta, corta, estado = 'activo', className = '', ...props }: Props) {
  return (
    <button type="button" className={`${base} ${estados[estado]} ${className}`} {...props}>
      {icono}
      {/* Texto completo en pantallas anchas, corto en medianas y solo el ícono en celular. El nombre accesible lo da aria-label. */}
      <span className={corta ? 'hidden xl:inline' : 'hidden sm:inline'}>{etiqueta}</span>
      {corta && <span className="hidden sm:inline xl:hidden">{corta}</span>}
    </button>
  )
}
