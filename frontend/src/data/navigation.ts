export interface NavRoute {
  readonly label: string;
  readonly href: string;
}

export const primaryNavigation: readonly NavRoute[] = [
  { label: 'Inicio', href: '/' },
  { label: 'Servicios', href: '/servicios' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Contacto', href: '/contacto' },
];

export const footerPublicNavigation: readonly NavRoute[] = [
  { label: 'Inicio', href: '/' },
  { label: 'Servicios', href: '/servicios' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Contacto y FAQ', href: '/contacto' },
];

export const studentNavigation: readonly NavRoute[] = [
  { label: 'Iniciar sesión', href: '/login' },
  { label: 'Crear cuenta', href: '/registro' },
  { label: 'Mi cuenta', href: '/mi-cuenta' },
];

export const navigationCopy = {
  skipLink: 'Saltar al contenido principal',
  brandName: 'Estudio Kaizen',
  brandTagline: 'Acompañamiento académico artesanal',
  mainNavAriaLabel: 'Navegación principal',
  mobileMenuOpenLabel: 'Abrir menú de navegación',
  mobileMenuCloseLabel: 'Cerrar menú de navegación',
  guestActions: {
    loginLabel: 'Iniciar sesión',
    loginHref: '/login',
    registerLabel: 'Crear cuenta',
    registerHref: '/registro',
  },
  authenticatedActions: {
    accountLabel: 'Mi cuenta',
    accountHref: '/mi-cuenta',
    logoutLabel: 'Cerrar sesión',
    loggingOutLabel: 'Saliendo...',
  },
} as const;
