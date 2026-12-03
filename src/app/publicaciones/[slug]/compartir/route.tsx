import { getArticleBySlug, getCanonicalArticleUrl, isSafeSlug, type Article } from '@/lib/blog/articles'
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import QRCode from 'qrcode'
import sharp from 'sharp'

/**
 * Imagen JPEG 1080×1920 para historias de Instagram: GET /publicaciones/{slug}/compartir.
 *
 * El fondo replica las portadas del Hero con sharp (Satori no mezcla capas en multiply): portada a pantalla
 * completa en cover al 75% sobre negro, degradado orange-green en multiply, sombra negra de abajo hacia arriba
 * y el grano de /textures/noise.png. Encima, Satori compone logo, categoría, título, QR y cierre, todo dentro
 * de la zona segura de historias (≈200px libres arriba y abajo para la interfaz de Instagram).
 *
 * Satori solo lee fuentes TTF/OTF/WOFF y estilos en línea: no usa Tailwind ni las fuentes de Typekit.
 * Playfair Display y Source Sans 3 (OFL, en public/fonts/share) sustituyen a The Seasons y Freight Neo.
 */

const WIDTH = 1080
const HEIGHT = 1920
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://eonbiosystem.com'
const BRAND_GREEN = '#123b2c'

const publicPath = (...parts: string[]) => join(process.cwd(), 'public', ...parts)

async function fetchImage(url: string | undefined) {
  if (!url) return null
  try {
    const response = await fetch(new URL(url, SITE_URL), { signal: AbortSignal.timeout(5000) })
    if (response.ok && (response.headers.get('content-type') ?? '').startsWith('image/')) {
      return Buffer.from(await response.arrayBuffer())
    }
  } catch (error) {
    console.error(`[share-image] ${url} failed`, error)
  }
  return null
}

/** Portada de mayor resolución disponible: desktop (1920×1080) → og → imagen de Publicaciones. */
async function coverImage(article: Article) {
  const cover = article.cover_image
  return (
    (await fetchImage(cover?.variants.desktop.url)) ??
    (await fetchImage(cover?.og.url)) ??
    (await readFile(publicPath('eon-publicaciones.jpg')))
  )
}

const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <linearGradient id="bottom" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity="1"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="0.22" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bottom)"/>
  <rect width="100%" height="100%" fill="url(#top)"/>
</svg>`)

async function heroBackground(cover: Buffer) {
  const [photo, gradient, noise] = await Promise.all([
    sharp(cover).resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' }).flatten().linear(0.75, 0).toBuffer(),
    readFile(publicPath('gradients', 'orange-green.svg')).then((svg) =>
      sharp(svg).resize(WIDTH, HEIGHT, { fit: 'cover' }).png().toBuffer(),
    ),
    readFile(publicPath('textures', 'noise.png')).then((tile) =>
      sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: '#000' } })
        .composite([{ input: tile, tile: true }])
        .linear(0.05, 0)
        .png()
        .toBuffer(),
    ),
  ])
  const image = await sharp(photo)
    .composite([
      { input: gradient, blend: 'multiply' },
      { input: shade, blend: 'over' },
      { input: noise, blend: 'screen' },
    ])
    .jpeg({ quality: 86 })
    .toBuffer()
  return `data:image/jpeg;base64,${image.toString('base64')}`
}

async function svgDataUri(file: string, recolor?: [string, string]) {
  let svg = await readFile(publicPath('logos', file), 'utf8')
  if (recolor) svg = svg.replaceAll(recolor[0], recolor[1])
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

function truncate(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[\s,;:.]+$/, '')}…`
}

const label = { fontSize: 24, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase' } as const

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

  const [serif, serifItalic, sans, sansSemibold, mark, background, qr] = await Promise.all([
    readFile(publicPath('fonts', 'share', 'playfair-display-latin-400-normal.woff')),
    readFile(publicPath('fonts', 'share', 'playfair-display-latin-400-italic.woff')),
    readFile(publicPath('fonts', 'share', 'source-sans-3-latin-400-normal.woff')),
    readFile(publicPath('fonts', 'share', 'source-sans-3-latin-600-normal.woff')),
    svgDataUri('eon-mark.svg', [BRAND_GREEN, '#ffffff']),
    coverImage(article).then(heroBackground),
    QRCode.toString(articleUrl.toString(), {
      type: 'svg',
      margin: 0,
      errorCorrectionLevel: 'M',
      color: { dark: BRAND_GREEN, light: '#ffffff' },
    }),
  ])

  const png = new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: WIDTH,
          height: HEIGHT,
          padding: '200px 80px 210px',
          backgroundImage: `url(${background})`,
          backgroundSize: `${WIDTH}px ${HEIGHT}px`,
          color: '#ffffff',
          fontFamily: 'Source Sans 3',
        }}
      >
        {/* Logo EON arriba a la izquierda y la sección a la derecha. */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} width={168} height={100} alt="" />
          <div style={{ fontFamily: 'Playfair Display', fontSize: 44 }}>Publicaciones</div>
        </div>

        <div style={{ display: 'flex', flex: 1 }} />

        {/* Como el hero del detalle: píldora de categoría y título centrados. */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div
            style={{
              ...label,
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
            }}
          >
            {article.category.name}
          </div>
          <div
            style={{
              marginTop: 32,
              fontFamily: 'Playfair Display',
              fontSize: 80,
              lineHeight: 1.08,
              letterSpacing: -1,
              textWrap: 'balance',
            }}
          >
            {truncate(article.title, 80)}
          </div>

          <div style={{ display: 'flex', marginTop: 72, padding: 18, borderRadius: 28, backgroundColor: '#ffffff' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/svg+xml;base64,${Buffer.from(qr).toString('base64')}`}
              width={200}
              height={200}
              alt=""
            />
          </div>
          <div style={{ ...label, marginTop: 24, color: 'rgba(255, 255, 255, 0.88)' }}>Lee el artículo completo</div>

          {/* Como «La longevidad no se improvisa.» del home: serif, interletra cerrada y «longevidad» en itálica. */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginTop: 64,
              fontFamily: 'Playfair Display',
              fontSize: 56,
              lineHeight: 1.1,
              letterSpacing: -1.4,
            }}
          >
            <div style={{ display: 'flex' }}>
              <span>La&nbsp;</span>
              <span style={{ fontStyle: 'italic' }}>longevidad</span>
              <span>&nbsp;se construye</span>
            </div>
            <div>todos los días.</div>
          </div>
          <div style={{ marginTop: 24, maxWidth: 800, fontSize: 30, lineHeight: 1.4, color: 'rgba(255, 255, 255, 0.8)' }}>
            Con el tiempo el cuerpo cambia: la recuperación, la fuerza y la forma en que respondemos.
          </div>
          <div style={{ marginTop: 8, fontSize: 30, lineHeight: 1.4, fontWeight: 600 }}>
            Visita EON BioSystem para conocer más.
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: 'Playfair Display', data: serif, weight: 400, style: 'normal' },
        { name: 'Playfair Display', data: serifItalic, weight: 400, style: 'italic' },
        { name: 'Source Sans 3', data: sans, weight: 400, style: 'normal' },
        { name: 'Source Sans 3', data: sansSemibold, weight: 600, style: 'normal' },
      ],
    },
  )

  // ImageResponse siempre entrega PNG; con la foto a pantalla completa pesa ~2 MB. En JPEG pesa ~4 veces menos.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 88, mozjpeg: true }).toBuffer()
  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
