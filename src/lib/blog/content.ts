import { parseFragment, serializeOuter, type DefaultTreeAdapterMap } from 'parse5'
import sanitizeHtml from 'sanitize-html'

type Node = DefaultTreeAdapterMap['childNode']
type Element = DefaultTreeAdapterMap['element']
export type ArticleBlock = { kind: 'text' | 'media'; html: string }

const mediaTags = new Set(['img', 'picture', 'video', 'figure', 'iframe'])
const wrapperTags = new Set(['div', 'section', 'article', 'main'])
const YOUTUBE_EMBED = 'https://www.youtube-nocookie.com/embed/'
/** Clases del CMS que el sitio sí estiliza; cualquier otra se descarta. */
const allowedFigureClasses = ['article-table', 'article-video']

function isElement(node: Node): node is Element {
  return 'tagName' in node
}

function hasClass(node: Element, className: string) {
  return node.attrs.some((attr) => attr.name === 'class' && attr.value.split(/\s+/).includes(className))
}

/** Las tablas van en el ancho de lectura, como el texto; el resto de figuras ocupa todo el ancho. */
function isMedia(node: Node): boolean {
  return isElement(node) && mediaTags.has(node.tagName) && !(node.tagName === 'figure' && hasClass(node, 'article-table'))
}

function containsMedia(node: Node): boolean {
  return isElement(node) && (isMedia(node) || node.childNodes.some(containsMedia))
}

/**
 * Las horizontales se recortan a 16:9 (cover); verticales, cuadradas o sin medidas se muestran completas (contain).
 * Se calcula con `width`/`height` del CMS; el valor que mande el CMS en `data-orientation` se reemplaza.
 */
function imageOrientation(attribs: Record<string, string>) {
  const width = Number.parseFloat(attribs.width ?? '')
  const height = Number.parseFloat(attribs.height ?? '')
  return width > 0 && height > 0 && width > height ? 'landscape' : 'portrait'
}

export function sanitizeArticleHtml(content: string) {
  // Presentation belongs to the site. Preserve semantic markup and media/link
  // attributes, but discard CMS styles, classes, font attributes and scripts.
  return sanitizeHtml(content, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'picture', 'source', 'video', 'iframe'],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'decoding', 'data-orientation'],
      source: ['src', 'srcset', 'sizes', 'type', 'media'],
      video: ['src', 'poster', 'controls', 'preload', 'width', 'height'],
      iframe: ['src', 'title', 'width', 'height', 'loading', 'allow', 'allowfullscreen', 'referrerpolicy'],
      figure: ['class', 'data-youtube-video'],
      th: ['scope', 'colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
      ol: ['start', 'reversed'],
      li: ['value'],
      time: ['datetime'],
    },
    allowedClasses: { figure: allowedFigureClasses },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowedSchemesByTag: { img: ['https', 'http'], source: ['https', 'http'], video: ['https', 'http'] },
    exclusiveFilter: (frame) =>
      frame.tag === 'iframe' && !String(frame.attribs.src ?? '').startsWith(YOUTUBE_EMBED),
    transformTags: {
      // Todos los enlaces del CMS son externos y se abren en otra pestaña.
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, target: '_blank', rel: 'noopener noreferrer' },
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, loading: 'lazy', decoding: 'async', 'data-orientation': imageOrientation(attribs) },
      }),
      video: (tagName, attribs) => ({ tagName, attribs: { ...attribs, controls: '', preload: 'none' } }),
      iframe: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: 'lazy',
          allow: 'accelerometer; encrypted-media; gyroscope; picture-in-picture',
          referrerpolicy: 'strict-origin-when-cross-origin',
          allowfullscreen: '',
        },
      }),
    },
  })
}

export function getArticleBlocks(content: string): ArticleBlock[] {
  const clean = sanitizeArticleHtml(content)
  const blocks: ArticleBlock[] = []
  function append(kind: ArticleBlock['kind'], html: string) {
    if (!html.trim()) return
    const previous = blocks.at(-1)
    if (kind === 'text' && previous?.kind === kind) previous.html += html
    else blocks.push({ kind, html })
  }
  function visit(node: Node) {
    if (isElement(node) && wrapperTags.has(node.tagName)) {
      node.childNodes.forEach(visit)
    } else if (isMedia(node)) {
      append('media', serializeOuter(node as Element))
    } else if (isElement(node) && containsMedia(node)) {
      // Split mixed paragraphs/links around media, preserving their text tags.
      let children: Node[] = []
      function flush() {
        if (children.length) append('text', serializeOuter({ ...(node as Element), childNodes: children }))
        children = []
      }
      for (const child of node.childNodes) {
        if (containsMedia(child)) {
          flush()
          visit(child)
        } else children.push(child)
      }
      flush()
    } else {
      append('text', serializeOuter(node))
    }
  }
  parseFragment(clean).childNodes.forEach(visit)
  return blocks
}

type Unit = { kind: ArticleBlock['kind']; html: string; text: string; tag?: string }

const headingTags = new Set(['h2', 'h3', 'h4'])

function textOf(node: Node): string {
  if (node.nodeName === '#text') return 'value' in node ? String(node.value) : ''
  return isElement(node) ? node.childNodes.map(textOf).join('') : ''
}

/**
 * Parte el artículo cerca de la mitad de su texto para intercalar un bloque (p. ej. un llamado a la acción).
 * Solo corta entre elementos de primer nivel, prefiere hacerlo justo antes de un subtítulo y nunca después de
 * un párrafo que termina en «:» (suele presentar la lista que sigue). Con muy poco texto devuelve todo en `before`.
 */
export function splitArticleBlocks(blocks: ArticleBlock[]): { before: ArticleBlock[]; after: ArticleBlock[] } {
  const units: Unit[] = blocks.flatMap((block): Unit[] =>
    block.kind === 'media'
      ? [{ kind: 'media', html: block.html, text: '' }]
      : parseFragment(block.html).childNodes.map((node) => ({
          kind: 'text',
          html: isElement(node) ? serializeOuter(node) : 'value' in node ? String(node.value) : '',
          text: textOf(node).trim(),
          tag: isElement(node) ? node.tagName : undefined,
        })),
  )
  const total = units.reduce((sum, unit) => sum + unit.text.length, 0)
  let best: { index: number; score: number } | null = null
  let seen = 0

  for (let index = 1; index < units.length; index++) {
    seen += units[index - 1].text.length
    const position = seen / Math.max(total, 1)
    if (position < 0.3 || position > 0.7 || units[index - 1].text.endsWith(':')) continue
    const score = Math.abs(position - 0.5) - (headingTags.has(units[index].tag ?? '') ? 0.12 : 0)
    if (!best || score < best.score) best = { index, score }
  }

  function regroup(slice: Unit[]) {
    const grouped: ArticleBlock[] = []
    for (const unit of slice) {
      const previous = grouped.at(-1)
      if (unit.kind === 'text' && previous?.kind === 'text') previous.html += unit.html
      else grouped.push({ kind: unit.kind, html: unit.html })
    }
    return grouped.filter((block) => block.html.trim())
  }

  if (!best || total < 1200) return { before: blocks, after: [] }
  return { before: regroup(units.slice(0, best.index)), after: regroup(units.slice(best.index)) }
}
