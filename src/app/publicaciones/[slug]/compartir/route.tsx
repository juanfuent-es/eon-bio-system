import { getArticleBySlug, getCanonicalArticleUrl, isSafeSlug } from '@/lib/blog/articles'
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import QRCode from 'qrcode'

/**
 * Imagen 1080×1920 para historias de Instagram: GET /publicaciones/{slug}/compartir.
 * Todo el contenido queda dentro de la zona segura (≈230px libres arriba y abajo para la interfaz de Instagram).
 * Satori solo lee fuentes TTF/OTF/WOFF y estilos en línea; por eso esta composición no usa Tailwind
 * ni las fuentes de Typekit: Playfair Display y Source Sans 3 (OFL, en public/fonts/share) las sustituyen.
 */

const WIDTH = 1080
const HEIGHT = 1920
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://eonbiosystem.com'

const colors = {
  background: '#123b2c',
  text: '#ffffff',
  muted: 'rgba(255, 255, 255, 0.74)',
  line: 'rgba(255, 255, 255, 0.18)',
  accent: '#e8893f',
}

const TAGLINE_TITLE = 'La longevidad se construye todos los días.'
const TAGLINE_BODY =
  'Con el tiempo el cuerpo cambia: la recuperación, la fuerza y la forma en que respondemos. Conoce más para cuidar tu cuerpo y tomar mejores decisiones con EON.'

const publicPath = (...parts: string[]) => join(process.cwd(), 'public', ...parts)

async function svgDataUri(file: string, recolor?: [string, string]) {
  let svg = await readFile(publicPath('logos', file), 'utf8')
  if (recolor) svg = svg.replaceAll(recolor[0], recolor[1])
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

async function coverDataUri(url: string | undefined) {
  if (url) {
    try {
      const response = await fetch(new URL(url, SITE_URL), { signal: AbortSignal.timeout(5000) })
      const type = response.headers.get('content-type') ?? ''
      if (response.ok && /image\/(jpeg|png)/.test(type)) {
        return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`
      }
    } catch (error) {
      console.error(`[share-image] cover ${url} failed`, error)
    }
  }
  const fallback = await readFile(publicPath('eon-publicaciones.jpg'))
  return `data:image/jpeg;base64,${fallback.toString('base64')}`
}

function truncate(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[\s,;:.]+$/, '')}…`
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeURIComponent((await params).slug)
  if (!isSafeSlug(slug)) return new Response('Not found', { status: 404 })

  const { data } = await getArticleBySlug(slug).catch(() => ({ data: null }))
  const article = data?.article
  if (!article) return new Response('Not found', { status: 404 })

  const articleUrl = new URL(getCanonicalArticleUrl(article.slug))
  articleUrl.searchParams.set('utm_source', 'instagram')
  articleUrl.searchParams.set('utm_medium', 'story')
  articleUrl.searchParams.set('utm_campaign', 'compartir')

  const [serif, sans, sansSemibold, mark, logotype, cover, qr] = await Promise.all([
    readFile(publicPath('fonts', 'share', 'playfair-display-latin-400-normal.woff')),
    readFile(publicPath('fonts', 'share', 'source-sans-3-latin-400-normal.woff')),
    readFile(publicPath('fonts', 'share', 'source-sans-3-latin-600-normal.woff')),
    svgDataUri('eon-mark.svg', ['#123b2c', '#ffffff']),
    svgDataUri('eon-logotype-slogan.svg'),
    coverDataUri(article.cover_image?.og.url),
    QRCode.toString(articleUrl.toString(), {
      type: 'svg',
      margin: 0,
      errorCorrectionLevel: 'M',
      color: { dark: colors.background, light: '#ffffff' },
    }),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: WIDTH,
          height: HEIGHT,
          padding: '220px 96px 230px',
          backgroundColor: colors.background,
          color: colors.text,
          fontFamily: 'Source Sans 3',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} width={84} height={50} alt="" />
          <div style={{ width: 1, height: 40, backgroundColor: colors.line }} />
          <div style={{ fontFamily: 'Playfair Display', fontSize: 34 }}>Publicaciones</div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover}
          width={888}
          height={444}
          alt=""
          style={{ marginTop: 44, borderRadius: 32, objectFit: 'cover' }}
        />

        <div
          style={{
            marginTop: 44,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: colors.accent,
          }}
        >
          {article.category.name}
        </div>
        <div style={{ marginTop: 16, fontFamily: 'Playfair Display', fontSize: 62, lineHeight: 1.12, textWrap: 'balance' }}>
          {truncate(article.title, 90)}
        </div>
        {article.synopsis ? (
          <div style={{ marginTop: 22, fontSize: 30, lineHeight: 1.4, color: colors.muted }}>
            {truncate(article.synopsis, 150)}
          </div>
        ) : null}

        <div style={{ display: 'flex', flex: 1 }} />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 40,
            paddingTop: 40,
            borderTop: `1px solid ${colors.line}`,
          }}
        >
          <div style={{ display: 'flex', padding: 16, borderRadius: 24, backgroundColor: '#ffffff' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/svg+xml;base64,${Buffer.from(qr).toString('base64')}`}
              width={196}
              height={196}
              alt=""
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 10 }}>
            <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: colors.accent }}>
              Lee el artículo completo
            </div>
            <div style={{ fontFamily: 'Playfair Display', fontSize: 34, lineHeight: 1.18, textWrap: 'balance' }}>{TAGLINE_TITLE}</div>
            <div style={{ fontSize: 23, lineHeight: 1.4, color: colors.muted }}>{TAGLINE_BODY}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 48 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logotype} width={210} height={168} alt="" />
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: 'Playfair Display', data: serif, weight: 400, style: 'normal' },
        { name: 'Source Sans 3', data: sans, weight: 400, style: 'normal' },
        { name: 'Source Sans 3', data: sansSemibold, weight: 600, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600' },
    },
  )
}
