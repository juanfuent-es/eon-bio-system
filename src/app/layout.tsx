import { Main } from '@/components/elements/main'
import { FacebookIcon } from '@/components/icons/social/facebook-icon'
import { InstagramIcon } from '@/components/icons/social/instagram-icon'
import { OuroborosPreloader, OuroborosScrollBackground } from '@/components/ouroboros'
import {
  FooterCategory,
  FooterLink,
  FooterWithNewsletterFormCategoriesAndSocialIcons,
  SocialLink,
} from '@/components/sections/footer-with-newsletter-form-categories-and-social-icons'
import { SiteHeader } from '@/components/site-header'
import { pageMetadata } from '@/lib/metadata'
import { siteContact, siteFineprint, siteLegal, siteLocation, siteSocial } from '@/lib/site'
import type { Metadata } from 'next'
import './globals.css'

const GTM_ID = 'GTM-5MQ3H94G'

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'EON BioSystem',
    description:
      'Evaluación, fuerza, nutrición y seguimiento biológico para construir tu salud, autonomía y longevidad.',
  }),
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://eonbiosystem.com'),
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    title: 'BioSystem',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-neutral-200 text-neutral-50" data-preloader="active" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager: inline y primero en <head>, tal como lo indica el snippet oficial. */}
        {/* eslint-disable-next-line @next/next/next-script-for-ga */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
          }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <link rel="stylesheet" href="https://use.typekit.net/xsn1nhj.css" />
      </head>
      <body className="w-full overflow-x-hidden">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <OuroborosPreloader />
        <OuroborosScrollBackground />
        <SiteHeader />
        <Main id="main-content">
          {children}

          <FooterWithNewsletterFormCategoriesAndSocialIcons
            id="footer"
            cta={
              <div className="flex flex-col gap-6 text-green-700">
                <div>
                  <h3 className="mb-2 font-semibold">Visítanos</h3>
                  <address className="text-sm/7 not-italic">
                    <a
                      href={siteLocation.mapsUrl}
                      target="_blank"
                      title="Ver Ubicación en GoogleMaps"
                      className="transition-colors md:hover:text-orange-600"
                    >
                      <p className="font-medium">{siteLocation.street}</p>
                      {siteLocation.lines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </a>
                    <div className="mt-4">
                      <h3 className="mb-2 font-semibold text-green-800">Horario:</h3>
                      {siteLocation.schedule.map(({ days, hours }) => (
                        <p key={days}>
                          {days} de {hours}
                        </p>
                      ))}
                    </div>
                  </address>
                </div>
              </div>
            }
            links={
              <>
                <FooterCategory title="Legal">
                  {siteLegal.map(({ href, label }) => (
                    <FooterLink key={href} href={href}>
                      {label}
                    </FooterLink>
                  ))}
                </FooterCategory>
                <FooterCategory title="Contacto">
                  <FooterLink href={`mailto:${siteContact.email}`}>{siteContact.email}</FooterLink>
                  <FooterLink target="_blank" href={siteContact.whatsapp.href}>
                    Whatsapp: {siteContact.whatsapp.label}
                  </FooterLink>
                </FooterCategory>
              </>
            }
            fineprint={siteFineprint}
            socialLinks={
              <>
                {siteSocial.map(({ name, href }) => (
                  <SocialLink key={name} href={href} name={name} target="_blank">
                    {name === 'Instagram' ? <InstagramIcon /> : <FacebookIcon />}
                  </SocialLink>
                ))}
              </>
            }
          />
        </Main>
      </body>
    </html>
  )
}
