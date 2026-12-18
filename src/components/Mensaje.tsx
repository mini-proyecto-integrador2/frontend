type Props = { tipo: 'error' | 'exito' | 'aviso'; children: React.ReactNode }

const estilos = {
  error: { caja: 'border-error bg-error-fondo', icono: 'stroke-error-texto' },
  exito: { caja: 'border-exito bg-exito-fondo', icono: 'stroke-exito-texto' },
  aviso: { caja: 'border-advertencia bg-advertencia-fondo', icono: 'stroke-advertencia-texto' },
}

// Componente "Mensaje" de la guía visual: ícono + color + texto (no depende solo del color).
export default function Mensaje({ tipo, children }: Props) {
  const { caja, icono } = estilos[tipo]
  return (
    <div role={tipo === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-lg border px-4 py-3 ${caja}`}>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${icono}`}>
        {tipo === 'error' && (
          <>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </>
        )}
        {tipo === 'exito' && (
          <>
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </>
        )}
        {tipo === 'aviso' && (
          <>
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
            <line x1="12" x2="12" y1="9" y2="13" />
            <line x1="12" x2="12.01" y1="17" y2="17" />
          </>
        )}
      </svg>
      <p>{children}</p>
    </div>
  )
}