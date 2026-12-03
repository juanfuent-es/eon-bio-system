import { ArticleCard } from '@/components/blog/article-card'
import { ArticleFilters } from '@/components/blog/article-filters'
import { CategoryChips } from '@/components/blog/category-chips'
import { Pagination } from '@/components/blog/pagination'
import { PlainButtonLink } from '@/components/elements/button'
import { Container } from '@/components/elements/container'
import { ArrowNarrowRightIcon } from '@/components/icons/arrow-narrow-right-icon'
import { Hero } from '@/components/sections/hero'
import { getReadingMinutes, listArticles, listCategories, type ArticleSummary } from '@/lib/blog/articles'
import { pageMetadata } from '@/lib/metadata'
import type { Metadata } from 'next'
import Link from 'next/link'

const PAGE_SIZE = 9
/** `?demo=N` simula N páginas con los artículos reales para revisar el diseño del listado y el paginador. */
const DEMO_MAX_PAGES = 20

type Filters = { category?: string; tag?: string; q?: string; page?: string; demo?: string }

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function single(value: string | string[] | undefined) {
  const first = Array.isArray(value) ? value[0] : value
  return first?.trim() || undefined
}

function demoPages(value: string | undefined) {
  const pages = Number.parseInt(value ?? '', 10)
  return Number.isFinite(pages) && pages > 1 ? Math.min(pages, DEMO_MAX_PAGES) : undefined
}

function listingHref(filters: Filters) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value && !(key === 'page' && value === '1')) params.set(key, value)
  })
  const query = params.toString()
  return `/publicaciones${query ? `?${query}` : ''}#articulos`
}

const description =
  'Artículos, evidencia y casos clínicos explicados con claridad para ayudarte a comprender mejor tu metabolismo, tu fuerza, tu salud, y tomar decisiones con más criterio.'

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const metadata = pageMetadata({ title: 'Publicaciones | EON BioSystem', description })
  // La vista previa repite artículos reales: no debe indexarse.
  return demoPages(single((await searchParams).demo)) ? { ...metadata, robots: { index: false } } : metadata
}

export default async function BlogPage({ searchParams }: PageProps) {
  const params = await searchParams
  const filters: Filters = {
    category: single(params.category),
    tag: single(params.tag)?.toLowerCase(),
    q: single(params.q),
  }
  const demo = demoPages(single(params.demo))
  const demoParam = demo ? String(demo) : undefined
  const requestedPage = Math.max(1, Number.parseInt(single(params.page) ?? '1', 10) || 1)

  const [response, categories] = await Promise.all([
    listArticles({ ...filters, page: String(demo ? 1 : requestedPage), pageSize: String(PAGE_SIZE) }).catch(() => ({
      data: null,
      status: 500,
    })),
    listCategories().catch(() => []),
  ])
  const failed = !response.data
  const fetched = response.data?.items ?? []
  const totalPages = demo ?? Math.max(1, Math.ceil((response.data?.total ?? 0) / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  // En la vista previa se repiten los artículos reales hasta llenar la página.
  const articles: ArticleSummary[] =
    demo && fetched.length > 0 ? Array.from({ length: PAGE_SIZE }, (_, i) => fetched[i % fetched.length]) : fetched
  const readingMinutes = await getReadingMinutes(articles.map((article) => article.slug))

  const isFiltered = Boolean(filters.category || filters.tag || filters.q)
  // Solo se muestran las categorías con artículos publicados, salvo la seleccionada.
  const visibleCategories = categories.filter((c) => c.article_count > 0 || c.slug === filters.category)
  const activeCategoryName =
    categories.find((c) => c.slug === filters.category)?.name ??
    fetched.find((a) => a.category.slug === filters.category)?.category.name
  const showListing = articles.length > 0 || isFiltered || failed
  // Buscador y selector solo cuando ya hay más de una página de publicaciones (o en la vista previa / con búsqueda activa).
  const publishedCount = categories.reduce((sum, c) => sum + c.article_count, 0) || (isFiltered ? 0 : (response.data?.total ?? 0))
  const showSearch = publishedCount > PAGE_SIZE || Boolean(demo || filters.q)

  return (
    <>
      <Hero
        data-full-height
        imageSrc="/eon-publicaciones.jpg"
        imageAlt="Ricardo Sánchez"
        logo={{ src: '/logos/eon-publicaciones-logo.svg', alt: 'EON Publicaciones' }}
        subheadline={<p>{description}</p>}
        cta={
          showListing ? (
            <PlainButtonLink href="#articulos" size="lg">
              Entiende tu cuerpo <ArrowNarrowRightIcon />
            </PlainButtonLink>
          ) : undefined
        }
      />

      {showListing ? (
        <section id="articulos" className="scroll-mt-28 px-4">
          {/* Hero (16px) + sección (16px) + pt = gap + los 4px de pb-1 de los chips: el mismo aire arriba y abajo de los chips. */}
          <Container className="flex flex-col gap-8 pt-1 pb-16 sm:gap-10 sm:pt-3 sm:pb-20">
            <div className="flex flex-col gap-4">
              {showSearch ? (
                <ArticleFilters
                  categories={visibleCategories}
                  category={filters.category}
                  q={filters.q}
                  tag={filters.tag}
                />
              ) : null}
              {visibleCategories.length > 0 ? (
                <CategoryChips
                  categories={visibleCategories}
                  active={filters.category}
                  hrefFor={(category) => listingHref({ category, tag: filters.tag, q: filters.q, demo: demoParam })}
                />
              ) : null}
            </div>

            {demo ? (
              <p className="text-center text-sm/6 text-orange-700">
                Vista previa: {totalPages} páginas simuladas con los artículos publicados.{' '}
                <Link href={listingHref({})} className="underline hover:text-orange-600">
                  Ver listado real
                </Link>
              </p>
            ) : null}

            {filters.tag || filters.q ? (
              <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm/6 text-green-800">
                <span>
                  {filters.tag ? (
                    <>
                      Tema: <strong className="font-semibold">#{filters.tag}</strong>
                    </>
                  ) : null}
                  {filters.tag && filters.q ? ' · ' : null}
                  {filters.q ? (
                    <>
                      Búsqueda: <strong className="font-semibold">“{filters.q}”</strong>
                    </>
                  ) : null}
                </span>
                <Link href={listingHref({ category: filters.category })} className="underline hover:text-orange-600">
                  Quitar filtro
                </Link>
              </p>
            ) : null}

            {articles.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {articles.map((article, index) => (
                  <ArticleCard
                    key={`${article.id}-${index}`}
                    article={article}
                    readingMinutes={readingMinutes.get(article.slug)}
                    priority={page === 1 && index < 3}
                  />
                ))}
              </div>
            ) : (
              <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-xl bg-white p-8 text-center text-green-900 shadow-sm ring-1 ring-green-950/5">
                <p>
                  {failed
                    ? 'No pudimos cargar las publicaciones. Intenta de nuevo en unos minutos.'
                    : activeCategoryName
                      ? `Todavía no hay publicaciones en ${activeCategoryName}.`
                      : 'No encontramos publicaciones con ese filtro.'}
                </p>
                {isFiltered ? (
                  <PlainButtonLink href={listingHref({})}>
                    Ver todas las publicaciones <ArrowNarrowRightIcon />
                  </PlainButtonLink>
                ) : null}
              </div>
            )}

            <Pagination
              page={page}
              totalPages={totalPages}
              hrefFor={(n) => listingHref({ ...filters, page: String(n), demo: demoParam })}
            />
          </Container>
        </section>
      ) : null}
    </>
  )
}
