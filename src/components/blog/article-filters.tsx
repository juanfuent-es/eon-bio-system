'use client'

import { ChevronIcon } from '@/components/icons/chevron-icon'
import { MagnifyingGlassIcon } from '@/components/icons/magnifying-glass-icon'
import type { ArticleCategory } from '@/lib/blog/articles'
import { useRouter } from 'next/navigation'
import type { FormEvent } from 'react'

const fieldClassName =
  'w-full rounded-xl border-0 bg-white py-3 text-base/6 text-green-950 shadow-sm ring-1 ring-green-950/10 transition-shadow hover:ring-green-950/20 focus:ring-2 focus:ring-orange-500 focus:outline-none'

/**
 * Búsqueda y selector de categoría. Es un formulario GET a `/publicaciones`, así que funciona sin JS;
 * con JS navega sin recargar, omite los campos vacíos y aplica la categoría al elegirla.
 */
export function ArticleFilters({
  categories,
  category,
  q,
  tag,
}: {
  categories: ArticleCategory[]
  category?: string
  q?: string
  tag?: string
}) {
  const router = useRouter()

  function submit(form: HTMLFormElement) {
    const params = new URLSearchParams()
    new FormData(form).forEach((value, key) => {
      const text = String(value).trim()
      if (text) params.set(key, text)
    })
    const query = params.toString()
    router.push(`/publicaciones${query ? `?${query}` : ''}#articulos`, { scroll: false })
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submit(event.currentTarget)
  }

  return (
    <form
      action="/publicaciones#articulos"
      role="search"
      onSubmit={onSubmit}
      className="mx-auto flex w-full max-w-3xl flex-col gap-3 sm:flex-row"
    >
      {tag ? <input type="hidden" name="tag" value={tag} /> : null}
      <label className="relative flex-1">
        <span className="sr-only">Buscar artículos</span>
        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-green-900/50" />
        <input
          key={q ?? ''}
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar artículos…"
          autoComplete="off"
          className={`${fieldClassName} pr-4 pl-11 placeholder:text-green-900/50`}
        />
      </label>
      <label className="relative sm:w-64">
        <span className="sr-only">Categoría</span>
        <select
          key={category ?? ''}
          name="category"
          defaultValue={category ?? ''}
          onChange={(event) => event.currentTarget.form && submit(event.currentTarget.form)}
          className={`${fieldClassName} cursor-pointer appearance-none pr-10 pl-4`}
        >
          <option value="">Todas las categorías</option>
          {categories.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <ChevronIcon className="pointer-events-none absolute top-1/2 right-4 h-2 w-auto -translate-y-1/2 rotate-90 text-green-900/60" />
      </label>
      <button type="submit" className="sr-only">
        Buscar
      </button>
    </form>
  )
}
