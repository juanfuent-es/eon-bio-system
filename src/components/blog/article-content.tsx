import { Container } from '@/components/elements/container'
import { getArticleBlocks } from '@/lib/blog/content'

/** Tipografía de lectura: 16px con interlineado amplio en todos los tamaños de pantalla. */
const editorialTypography = [
  'prose prose-base font-sans text-green-900',
  'prose-headings:font-serif prose-headings:font-normal prose-headings:tracking-normal prose-headings:text-green-950',
  'prose-h2:mt-10 prose-h2:mb-3 prose-h2:text-2xl/tight prose-h2:font-normal sm:prose-h2:text-3xl/tight',
  'prose-h3:mt-8 prose-h3:mb-2 prose-h3:text-xl/snug prose-h3:font-normal sm:prose-h3:text-2xl/snug',
  'prose-h4:mt-6 prose-h4:mb-2 prose-h4:text-lg/snug prose-h4:font-normal',
  'prose-p:my-4 prose-p:text-base/7 prose-p:text-green-900',
  'prose-ul:my-4 prose-ul:list-[square] prose-ul:pl-5 prose-ol:my-4 prose-ol:pl-5 prose-li:my-1.5 prose-li:pl-1 prose-li:text-base/7 prose-li:marker:text-green-500 prose-li:prose-p:my-1',
  'prose-a:text-green-800 prose-a:underline-offset-2 hover:prose-a:text-orange-600 prose-strong:font-semibold prose-strong:text-green-950',
  'prose-blockquote:my-6 prose-blockquote:border-l-orange-500 prose-blockquote:pl-4 prose-blockquote:font-serif prose-blockquote:text-xl/snug prose-blockquote:font-normal prose-blockquote:text-green-950 prose-blockquote:not-italic',
  'prose-code:font-sans prose-pre:font-sans prose-pre:bg-green-50 prose-pre:text-green-900 prose-th:text-green-900',
  'prose-figcaption:mx-auto prose-figcaption:mt-3 prose-figcaption:max-w-xl prose-figcaption:text-center prose-figcaption:font-sans prose-figcaption:text-sm/6 prose-figcaption:text-green-700',
].join(' ')

/** Imágenes y videos: más anchos que el texto, centrados, con esquinas redondeadas y alto máximo de 80% de la pantalla. */
const mediaLayout = [
  'prose-figure:my-0 prose-video:my-0 prose-video:w-full prose-video:rounded-xl',
  'prose-img:mx-auto prose-img:my-0 prose-img:h-auto prose-img:max-h-[80svh] prose-img:w-auto prose-img:max-w-full prose-img:rounded-xl',
  '[&_picture]:block [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-xl [&_iframe]:border-0',
].join(' ')

export function ArticleContent({ content }: { content: string }) {
  return (
    <div className="space-y-8">
      {getArticleBlocks(content).map((block, index) => (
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
      ))}
    </div>
  )
}
