/** Datos del sitio compartidos por el header (menú móvil) y el footer: una sola fuente para no desincronizarlos. */

export const siteNavigation = [
  { href: '/muscle-assessment', label: 'Muscle Assessment' },
  { href: '/sistema', label: 'Sistema' },
  { href: '/publicaciones', label: 'Publicaciones' },
  { href: '/aplica', label: 'Aplica' },
]

export const siteContact = {
  email: 'contacto@eonbiosystem.com',
  whatsapp: { href: 'https://wa.me/+525549562488', label: '55 49 56 24 88' },
}

export const siteLocation = {
  mapsUrl: 'https://maps.app.goo.gl/7HCJZv8jL7gShTRs9',
  street: 'Alotepec #50, Coapa, Villa Quietud',
  lines: ['Alcaldía Coyoacán. CP #04918', 'Ciudad de México, CDMX'],
  schedule: [
    { days: 'Lunes a viernes', hours: '10:00 am - 7:00 pm' },
    { days: 'Sábado', hours: '8:00 am - 4:00 pm' },
  ],
}

export const siteSocial = [
  { name: 'Instagram', href: 'https://www.instagram.com/eonbiosystem' },
  { name: 'Facebook', href: 'https://www.facebook.com/eonbiosystem' },
] as const

export const siteLegal = [
  { href: '/privacidad', label: 'Aviso de Privacidad' },
  { href: '/terminos-condiciones', label: 'Términos y Condiciones' },
]

export const siteFineprint = '© 2026 EON BioSystem. Todos los derechos reservados.'
