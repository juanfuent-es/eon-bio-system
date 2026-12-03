import { coverAlt, formatArticleShortDate, type ArticleSummary } from '@/lib/blog/articles'
import Link from 'next/link'

/** Portada → categoría → título → sinopsis → fecha y tiempo de lectura. */
export function ArticleCard({
  article,
  readingMinutes,
  priority = false,
  headingLevel = 2,
}: {
  article: ArticleSummary
  readingMinutes?: number
  priority?: boolean
  /** 3 cuando las tarjetas van bajo otro h2, como en «Más publicaciones». */
  headingLevel?: 2 | 3
}) {
  const Title = `h${headingLevel}` as const
  const cover = article.cover_image
  const date = formatArticleShortDate(article.published_at)

  return (
    <Link
      href={`/publicaciones/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl bg-white text-green-950 shadow-sm ring-1 ring-green-950/5 transition-shadow hover:shadow-lg hover:shadow-green-950/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
    >
      {/* Mismas capas que las portadas del Hero: foto al 75% sobre negro, degradado en multiply, sombra y grano. */}
      <div className="relative isolate aspect-video w-full overflow-hidden bg-black">
        {cover ? (
          // Las versiones ya vienen generadas por el CMS; no pasan por el optimizador de Next.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.variants.mobile.url}
            srcSet={`${cover.variants.mobile.url} ${cover.variants.mobile.width}w, ${cover.variants.tablet.url} ${cover.variants.tablet.width}w`}
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            width={cover.variants.mobile.width}
            height={cover.variants.mobile.height}
            alt={coverAlt(article)}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="absolute inset-0 -z-10 size-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[url(/gradients/orange-green.svg)] bg-cover bg-center mix-blend-multiply"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
        <div aria-hidden="true" className="noise-overlay" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <span className="text-xs/5 font-semibold tracking-[0.08em] text-orange-600 uppercase">
          {article.category.name}
        </span>
        <Title className="article-card-title transition-colors group-hover:text-orange-600">{article.title}</Title>
        {article.synopsis ? <p className="line-clamp-3 text-sm/6 text-green-900/72">{article.synopsis}</p> : null}
        {date || readingMinutes ? (
          <div className="mt-auto flex flex-wrap items-center gap-x-2 pt-3 text-xs/5 text-green-700">
            {date ? <time dateTime={article.published_at}>{date}</time> : null}
            {date && readingMinutes ? <span aria-hidden="true">•</span> : null}
            {readingMinutes ? <span>{readingMinutes} min de lectura</span> : null}
          </div>
        ) : null}
      </div>
    </Link>
  )
}
