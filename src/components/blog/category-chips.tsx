import type { ArticleCategory } from '@/lib/blog/articles'
import { clsx } from 'clsx/lite'
import Link from 'next/link'

/** Atajos de categoría: «Todos» + las categorías con artículos publicados. */
export function CategoryChips({
  categories,
  active,
  hrefFor,
}: {
  categories: ArticleCategory[]
  active?: string
  hrefFor: (category?: string) => string
}) {
  return (
    <nav aria-label="Categorías">
      <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
        {[{ slug: undefined, name: 'Todos' }, ...categories].map((category) => {
          const isActive = active === category.slug
          return (
            <li key={category.slug ?? 'todos'} className="shrink-0">
              <Link
                href={hrefFor(category.slug)}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={clsx(
                  'block rounded-full px-4 py-2 text-sm/5 font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500',
                  isActive ? 'bg-green-900 text-white' : 'text-green-950 hover:bg-green-900/8',
                )}
              >
                {category.name}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
