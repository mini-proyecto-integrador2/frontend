import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const CORREO = 'luis.yair.valencia@correounivalle.edu.co'

const enlace =
  'font-semibold text-primario underline rounded hover:text-primario-oscuro focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primario-oscuro focus-visible:ring-offset-2'

// Marca visible (con texto, no solo color) para lo que todavía no se ha comprobado con pruebas reales.
function Pendiente() {
  return (
    <span className="ml-1 whitespace-nowrap rounded-full border border-advertencia bg-[#FFFBEB] px-2 py-0.5 text-sm font-semibold text-texto">
      Pendiente de verificar
    </span>
  )
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-xl font-semibold text-texto">{titulo}</h2>
      <div className="mt-2 space-y-2 text-base text-texto">{children}</div>
    </section>
  )
}

// US-15: declaración de accesibilidad. Solo se afirma lo que está implementado; los resultados de las pruebas se llenan cuando existan.
export default function Accesibilidad() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-4">
      <div className="rounded-xl border border-borde bg-white p-6">
        <h1 className="text-2xl font-bold text-texto sm:text-3xl">Declaración de accesibilidad</h1>
        <p className="mt-2 text-base text-texto-secundario">
          Última actualización: 17 de diciembre de 2026.
        </p>

        <Seccion titulo="Nuestro compromiso">
          <p>
            Salón de Estudio es una aplicación para que estudiantes se reúnan en salas con videollamada y chat. Queremos que
            pueda usarla cualquier persona, también quienes navegan solo con teclado o con lector de pantalla. Tomamos como
            referencia las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA.
          </p>
        </Seccion>

        <Seccion titulo="Estado de conformidad">
          <p>
            Estado actual: <strong>conformidad parcial</strong> con WCAG 2.2 AA. Estamos terminando las pruebas finales y
            publicaremos aquí el resultado cuando estén listas.
            <Pendiente />
          </p>
        </Seccion>

        <Seccion titulo="Lo que ya incluye la aplicación">
          <ul className="list-disc space-y-1 pl-5">
            <li>Se puede usar con el teclado: Tab para avanzar, Mayús + Tab para volver, Enter o Espacio para pulsar y Esc para cerrar avisos y menús.</li>
            <li>Al empezar a navegar con Tab aparece el enlace «Saltar al contenido».</li>
            <li>Todos los campos de los formularios tienen etiqueta, y los errores se explican con texto, no solo con color.</li>
            <li>Los botones de la videollamada (micrófono, cámara, compartir pantalla y salir) tienen nombre y anuncian su estado a los lectores de pantalla.</li>
            <li>El foco del teclado siempre se ve, y los botones y enlaces principales tienen un tamaño cómodo para pulsarlos.</li>
            <li>La contraseña se puede mostrar u ocultar, y las ayudas de los campos se pueden leer también con el teclado.</li>
            <li>Hay una página de <Link to="/ayuda" className={enlace}>Ayuda</Link> con los pasos para cada tarea.</li>
          </ul>
        </Seccion>

        <Seccion titulo="Cómo lo comprobamos">
          <ul className="list-disc space-y-1 pl-5">
            <li>Pruebas con teclado de las tareas principales: registrarse, ingresar, crear una sala, unirse y usar la videollamada.<Pendiente /></li>
            <li>Pruebas con lector de pantalla (NVDA en Windows y VoiceOver).<Pendiente /></li>
            <li>Revisión automática con Lighthouse en Inicio, Ingresar, Registro, Panel y Sala.<Pendiente /></li>
          </ul>
        </Seccion>

        <Seccion titulo="Limitaciones conocidas">
          <ul className="list-disc space-y-1 pl-5">
            <li>En celulares y en pantallas de poca altura, la sala puede necesitar desplazarse hacia abajo para ver el chat.</li>
            <li>Las videollamadas dependen del navegador y de los permisos de cámara y micrófono. No ofrecemos subtítulos automáticos.</li>
            <li>Podemos encontrar más limitaciones al terminar las pruebas; las agregaremos aquí.<Pendiente /></li>
          </ul>
        </Seccion>

        <Seccion titulo="¿Encontraste un problema de accesibilidad?">
          <p>
            Cuéntanos qué página usabas, qué pasó y con qué navegador o lector de pantalla. Escríbenos a{' '}
            <a href={`mailto:${CORREO}`} className={enlace}>{CORREO}</a>. Revisaremos tu mensaje lo antes posible.
          </p>
        </Seccion>
      </div>
    </article>
  )
}
