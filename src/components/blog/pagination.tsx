import { ArrowNarrowLeftIcon } from '@/components/icons/arrow-narrow-left-icon'
import { ArrowNarrowRightIcon } from '@/components/icons/arrow-narrow-right-icon'
import { paginationItems } from '@/lib/blog/pagination'
import { clsx } from 'clsx/lite'
import Link from 'next/link'

const itemClassName =
  'grid size-10 place-items-center rounded-full text-sm/5 font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500'
const idleClassName = 'bg-white text-green-950 shadow-sm ring-1 ring-green-950/10 hover:ring-green-950/30'

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number
  totalPages: number
  hrefFor: (page: number) => string
}) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={clsx(itemClassName, idleClassName)}>
          <ArrowNarrowLeftIcon className="size-4" />
          <span className="sr-only">Página anterior</span>
        </Link>
      ) : null}
      {paginationItems(page, totalPages).map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} aria-hidden="true" className="grid size-10 place-items-center text-green-700">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Página ${item}`}
            className={clsx(itemClassName, item === page ? 'bg-green-900 text-white' : idleClassName)}
          >
            {item}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={clsx(itemClassName, idleClassName)}>
          <ArrowNarrowRightIcon className="size-4" />
          <span className="sr-only">Página siguiente</span>
        </Link>
      ) : null}
    </nav>
  )
}
