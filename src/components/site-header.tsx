'use client'

import { FacebookIcon } from '@/components/icons/social/facebook-icon'
import { InstagramIcon } from '@/components/icons/social/instagram-icon'
import { siteContact, siteLegal, siteLocation, siteNavigation, siteSocial } from '@/lib/site'
import { clsx } from 'clsx/lite'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment, useEffect, useRef, useState } from 'react'
import { NavButtonLink } from './elements/nav-button'

const socialIcons = { Instagram: InstagramIcon, Facebook: FacebookIcon }

// Jerarquía del pie del menú móvil: sección → dato → detalle, cada nivel más chico y más tenue.
// Dato y detalle no llevan interlineado: cada bloque elige el suyo (pares compactos en Contacto y Horario).
const eyebrow = 'text-xs/5 font-semibold tracking-[0.08em] text-orange-600 uppercase'
const itemTitle = 'text-sm font-medium transition-colors group-hover:text-orange-500'
const itemDetail = 'text-xs text-green-950/60'

export function SiteHeader() {
  const pathname = usePathname() ?? '/'
  const [openPath, setOpenPath] = useState<string | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const menuOpen = openPath === pathname
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  useEffect(() => {
    if (!menuOpen) return

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenPath(null)
        toggleRef.current?.focus()
      }
    }

    // El menú móvil ocupa toda la pantalla: la página no debe desplazarse debajo.
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    // Al pasar a escritorio el menú desaparece (md:hidden); se cierra para liberar el scroll.
    const desktop = window.matchMedia('(min-width: 48rem)')
    const closeOnDesktop = () => desktop.matches && setOpenPath(null)

    document.addEventListener('keydown', closeOnEscape)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      root.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [menuOpen])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-60 p-4 sm:p-6" id="navbar">
      <nav aria-label="Navegación principal" className="flex items-start justify-between gap-4">
        <Link
          href="/"
          aria-label="Ir a EON BioSystem"
          onClick={() => setOpenPath(null)}
          className={clsx(
            'group pointer-events-auto inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-white/90 shadow-lg ring-1 shadow-black/10 ring-black/10 backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500',
            menuOpen && 'invisible opacity-0',
          )}
        >
          <Image
            id="eon-logo"
            src="/logos/eon-mark.svg"
            alt=""
            width={100}
            height={60}
            priority
            className="h-auto w-11 transition-transform group-hover:md:scale-110"
          />
        </Link>
        <div className="pointer-events-auto hidden min-w-0 flex-wrap justify-end gap-2 pt-2 md:flex">
          {siteNavigation.map(({ href, label }) => (
            <NavButtonLink key={href} href={href} active={isActive(href)} onClick={() => setOpenPath(null)}>
              {label}
            </NavButtonLink>
          ))}
        </div>
        <div className="pointer-events-auto md:hidden">
          <button
            ref={toggleRef}
            type="button"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setOpenPath(menuOpen ? null : pathname)}
            className="relative z-10 inline-flex size-16 cursor-pointer items-center justify-center rounded-full bg-white/90 text-green-950 shadow-lg ring-1 shadow-black/10 ring-black/10 backdrop-blur transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              className="size-6"
            >
              <path d={menuOpen ? 'M6 6l12 12M6 18L18 6' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>

          {/* Menú móvil a pantalla completa, alineado a la izquierda: entra y sale deslizándose desde la izquierda.
              Logo arriba, secciones al centro y datos de contacto abajo. */}
          <div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            inert={!menuOpen}
            className={clsx(
              'fixed inset-0 isolate overflow-y-auto overscroll-contain bg-white text-green-950 transition-[translate,visibility] duration-500 ease-in-out motion-reduce:transition-none',
              menuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full',
            )}
          >
            {/* Fondo: el símbolo de la serpiente en vertical, relleno con el degradado de marca y muy tenue;
                más grande que la pantalla y cargado a la derecha, donde queda la cabeza. */}
            {/* El panel se desplaza con translate, así que fixed se comporta como absolute: el contenedor recorta
                el símbolo para que no alargue el scroll. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              <div className="absolute top-1/2 left-2/5 h-[75svh] w-[150svh] -translate-x-1/2 -translate-y-1/2 rotate-90 bg-[url(/gradients/orange-green.svg)] bg-cover mask-[url(/logos/symbol.svg)] mask-contain mask-center mask-no-repeat opacity-30" />
            </div>
            <div className="flex min-h-full flex-col gap-6 px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <Link href="/" onClick={() => setOpenPath(null)} aria-label="Ir a EON BioSystem" className="w-fit">
                {/* El logotipo con eslogan es blanco: se pinta en verde con la misma figura como máscara. */}
                <span
                  aria-hidden="true"
                  className="block aspect-5/4 w-28 bg-green-950 mask-[url(/logos/eon-logotype-slogan.svg)] mask-contain mask-left mask-no-repeat"
                />
              </Link>

              <ul className="my-auto flex flex-col">
                {siteNavigation.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpenPath(null)}
                      aria-current={isActive(href) ? 'page' : undefined}
                      className={clsx(
                        'block py-1.5 font-serif text-3xl/tight transition-colors hover:text-orange-500',
                        isActive(href) && 'text-orange-500',
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                  <div className="flex flex-col gap-2">
                    <span className={eyebrow}>Contacto</span>
                    <a href={`mailto:${siteContact.email}`} className="group flex flex-col">
                      <span className={clsx(itemTitle, 'leading-4')}>Mail</span>
                      <span className={clsx(itemDetail, 'leading-4')}>{siteContact.email}</span>
                    </a>
                    <a href={siteContact.whatsapp.href} target="_blank" rel="noopener" className="group flex flex-col">
                      <span className={clsx(itemTitle, 'leading-4')}>WhatsApp</span>
                      <span className={clsx(itemDetail, 'leading-4')}>{siteContact.whatsapp.label}</span>
                    </a>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className={eyebrow}>Horario</span>
                    {siteLocation.schedule.map(({ days, hours }) => (
                      <div key={days} className="flex flex-col">
                        <span className={clsx(itemTitle, 'leading-4')}>{days}</span>
                        <span className={clsx(itemDetail, 'leading-4')}>{hours}</span>
                      </div>
                    ))}
                  </div>
                  <div className="col-span-2 flex flex-col gap-1.5">
                    <span className={eyebrow}>Visítanos</span>
                    <a href={siteLocation.mapsUrl} target="_blank" rel="noopener" className="group flex flex-col">
                      <span className={clsx(itemTitle, 'leading-5')}>{siteLocation.street}</span>
                      <span className={clsx(itemDetail, 'leading-5')}>{siteLocation.lines.join(' · ')}</span>
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-green-950/10 pt-4 text-xs/5 text-green-950/60">
                  <div className="flex items-center gap-3">
                    {siteSocial.map(({ name, href }) => {
                      const Icon = socialIcons[name]
                      return (
                        <a
                          key={name}
                          href={href}
                          target="_blank"
                          rel="noopener"
                          aria-label={name}
                          className="flex text-green-950 transition-colors hover:text-orange-500"
                        >
                          <Icon className="size-5" />
                        </a>
                      )
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    {siteLegal.map(({ href, label }, index) => (
                      <Fragment key={href}>
                        {index > 0 ? <span aria-hidden="true">·</span> : null}
                        <Link href={href} onClick={() => setOpenPath(null)} className="hover:text-orange-500">
                          {label}
                        </Link>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
