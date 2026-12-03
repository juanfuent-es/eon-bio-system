import { Container } from '@/components/elements/container'
import { getArticleBlocks, splitArticleBlocks, type ArticleBlock } from '@/lib/blog/content'
import type { ReactNode } from 'react'

/** Tipografía de lectura: 16px con interlineado de 26px y listas compactas en todos los tamaños de pantalla. */
const editorialTypography = [
  'prose prose-base font-sans text-green-900',
  'prose-headings:font-serif prose-headings:font-normal prose-headings:tracking-normal prose-headings:text-green-950',
  'prose-h2:mt-8 prose-h2:mb-2 prose-h2:text-2xl/tight prose-h2:font-normal sm:prose-h2:text-3xl/tight',
  'prose-h3:mt-6 prose-h3:mb-1.5 prose-h3:text-xl/snug prose-h3:font-normal sm:prose-h3:text-2xl/snug',
  'prose-h4:mt-5 prose-h4:mb-1 prose-h4:text-lg/snug prose-h4:font-normal',
  'prose-p:my-3 prose-p:text-base/6.5 prose-p:text-green-900',
  'prose-ul:my-3 prose-ul:list-[square] prose-ul:pl-5 prose-ol:my-3 prose-ol:pl-5 prose-li:my-0.5 prose-li:pl-0.5 prose-li:text-base/6 prose-li:marker:text-green-500 prose-li:prose-p:my-0',
  'prose-a:text-green-800 prose-a:underline-offset-2 hover:prose-a:text-orange-600 prose-strong:font-semibold prose-strong:text-green-950',
  'prose-blockquote:my-6 prose-blockquote:border-l-orange-500 prose-blockquote:pl-4 prose-blockquote:font-serif prose-blockquote:text-xl/snug prose-blockquote:font-normal prose-blockquote:text-green-950 prose-blockquote:not-italic',
  'prose-code:font-sans prose-pre:font-sans prose-pre:bg-green-50 prose-pre:text-green-900 prose-th:text-green-900',
  'prose-figcaption:mx-auto prose-figcaption:mt-3 prose-figcaption:max-w-xl prose-figcaption:text-center prose-figcaption:font-sans prose-figcaption:text-sm/6 prose-figcaption:text-green-700',
].join(' ')

/**
 * Imágenes y videos: más anchos que el texto, centrados y redondeados, en un marco 16:9 de alto máximo 80% de la pantalla.
 * Horizontales (`data-orientation="landscape"`, ver content.ts) llenan el marco con cover; las demás se ven completas con contain.
 */
const mediaLayout = [
  'prose-figure:my-0 prose-video:my-0 prose-video:w-full prose-video:rounded-xl',
  'prose-img:my-0 prose-img:aspect-video prose-img:h-auto prose-img:max-h-[80svh] prose-img:w-full prose-img:rounded-xl prose-img:bg-green-950/5 prose-img:object-contain [&_img[data-orientation=landscape]]:object-cover',
  '[&_picture]:block [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-xl [&_iframe]:border-0',
].join(' ')

function Blocks({ blocks }: { blocks: ArticleBlock[] }) {
  return blocks.map((block, index) => (
    <Container key={index}>
      {block.kind === 'text' ? (
        <div
          className={`${editorialTypography} mx-auto max-w-xl break-words *:first:mt-0 *:last:mb-0 [&_pre]:overflow-x-auto [&_.article-table]:my-6 [&_.article-table]:overflow-x-auto [&_.article-table_table]:my-0 [&_table]:tabular-nums [&_td_p]:my-0 [&_th_p]:my-0 [&_figure:not(.article-table)_table]:block [&_figure:not(.article-table)_table]:overflow-x-auto`}
          dangerouslySetInnerHTML={{ __html: block.html }}
        />
      ) : (
        <div
          className={`${editorialTypography} ${mediaLayout} mx-auto max-w-4xl`}
          dangerouslySetInnerHTML={{ __html: block.html }}
        />
      )}
    </Container>
  ))
}

/** `midpoint` se intercala cerca de la mitad del texto (ver `splitArticleBlocks`). */
export function ArticleContent({ content, midpoint }: { content: string; midpoint?: ReactNode }) {
  const blocks = getArticleBlocks(content)
  const { before, after } = midpoint ? splitArticleBlocks(blocks) : { before: blocks, after: [] }

  return (
    <div className="space-y-6">
      <Blocks blocks={before} />
      {after.length > 0 ? (
        <>
          {midpoint}
          <Blocks blocks={after} />
        </>
      ) : null}
    </div>
  )
}
