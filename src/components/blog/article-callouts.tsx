import { ButtonLink } from '@/components/elements/button'
import { Container } from '@/components/elements/container'
import { ArrowNarrowRightIcon } from '@/components/icons/arrow-narrow-right-icon'

/**
 * A mitad del artículo: una frase centrada, como cita, y el mismo botón «Conoce el sistema» del home.
 * Sin fondo ni tarjeta para no interrumpir la lectura.
 */
export function SystemCallout() {
  return (
    <Container>
      <aside
        aria-label="Conoce el sistema EON BioSystem"
        className="mx-auto flex max-w-xl flex-col items-center gap-6 py-6 text-center"
      >
        <p className="article-card-title font-serif text-green-950">
          <span className="heading-line">Leer te da contexto.</span>
          <span className="heading-line">
            <em>Medirte</em> te da dirección.
          </span>
        </p>
        <ButtonLink href="/sistema" size="lg">
          Conoce el sistema <ArrowNarrowRightIcon />
        </ButtonLink>
      </aside>
    </Container>
  )
}

/**
 * Después de la firma, fuera del bloque del artículo y a todo lo ancho: invitación a la evaluación inicial.
 * Mismas capas que las portadas del Hero (fondo verde, degradado en multiply y grano) y el mismo margen
 * y redondeo que el bloque del artículo.
 */
export function ApplyCallout() {
  return (
    <aside
      aria-label="Solicita tu evaluación"
      className="relative isolate mx-4 mt-4 overflow-hidden rounded-lg bg-green-800 py-16 text-center text-white sm:py-24 lg:rounded-xl xl:rounded-2xl 2xl:rounded-3xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[url(/gradients/orange-green.svg)] bg-cover bg-center mix-blend-multiply"
      />
      <div aria-hidden="true" className="noise-overlay" />
      <Container className="relative z-10 flex flex-col items-center gap-4">
        <span className="text-xs/5 font-semibold tracking-[0.08em] text-orange-300 uppercase">Evaluación inicial</span>
        <h2 className="article-card-title max-w-2xl">
          ¿Quieres saber <em>cómo estás hoy</em>?
        </h2>
        <p className="max-w-lg text-base/6.5 text-white/80">
          Aplica para agendar tu evaluación: medimos composición corporal, fuerza y función para construir una
          estrategia a tu medida.
        </p>
        <div className="flex flex-col items-center gap-2 pt-2">
          <ButtonLink href="/aplica" size="lg">
            Aplica para tu evaluación <ArrowNarrowRightIcon />
          </ButtonLink>
          <span className="text-xs/5 text-white/60">*Acceso mediante evaluación previa. Revisamos cada solicitud.</span>
        </div>
      </Container>
    </aside>
  )
}
