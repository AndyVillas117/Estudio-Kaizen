export type ServiceCategory = 'tesis' | 'pasantias' | 'ofimatica' | 'audiovisual';

export type ServiceFilterId = 'all' | ServiceCategory;

export type ThesisCareerId = 'derecho' | 'ingenieria' | 'diseno';

export interface RouteSeoMeta {
  readonly title: string;
  readonly description: string;
  readonly ogTitle: string;
  readonly ogDescription: string;
  readonly ogImage: string;
  readonly noindex?: boolean;
}

export interface ChapterRateItem {
  readonly chapter: string;
  readonly priceUsd: string;
  readonly note?: string;
}

export interface CareerPricingSheet {
  readonly id: ThesisCareerId | 'pasantias';
  readonly label: string;
  readonly shortLabel: string;
  readonly heading: string;
  readonly sourcePostImage: string;
  readonly sourcePostAlt: string;
  readonly items: readonly ChapterRateItem[];
}

export interface ServiceItem {
  readonly slug: string;
  readonly title: string;
  readonly category: ServiceCategory;
  readonly categoryLabel: string;
  readonly overviewBadge: string;
  readonly overviewSummary: string;
  readonly badge: string;
  readonly shortDescription: string;
  readonly deliverables: readonly string[];
  readonly customRateNote?: string;
  readonly extraCareerNote?: string;
  readonly pricingSheets?: readonly CareerPricingSheet[];
  readonly ctaLabel: string;
  readonly whatsappTemplate: string;
  readonly supportImage?: {
    readonly src: string;
    readonly alt: string;
  };
}

export interface HowItWorksStep {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

export interface KaizenPillar {
  readonly title: string;
  readonly description: string;
}

export interface AcademicAreaCard {
  readonly title: string;
  readonly description: string;
}

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface ChatbotServiceOption {
  readonly slug: string;
  readonly label: string;
}

export interface FormFieldCopy {
  readonly label: string;
  readonly placeholder: string;
  readonly helper: string;
  readonly error: string;
}

export const brandAssets = {
  logo: {
    src: '/images/logo-ek.webp',
    alt: 'Monograma EK de Estudio Kaizen con flecha ascendente',
    width: 96,
    height: 96,
  },
  huhu: {
    src: '/images/huhu-mascota.webp',
    alt: 'Huhu, mascota búho de Estudio Kaizen con lentes redondos y corbatín de lunares, saludando con un ala',
    width: 420,
    height: 391,
  },
  huhuAvatar: {
    src: '/images/huhu-avatar.webp',
    alt: 'Retrato cercano del rostro de Huhu, guía de Estudio Kaizen con lentes redondos',
    width: 256,
    height: 256,
  },
  founders: {
    sam: {
      src: '/images/sam-chiquitito-2.webp',
      alt: 'Ilustración versión mini de Sam, cofundador de Estudio Kaizen',
      width: 600,
      height: 800,
    },
    delia: {
      src: '/images/delia-chiquitita.webp',
      alt: 'Ilustración versión mini de Delia, cofundadora de Estudio Kaizen',
      width: 600,
      height: 800,
    },
  },
  ogDefault: {
    src: '/images/og-estudio-kaizen.png',
    alt: 'Estudio Kaizen — Acompañamiento académico humano para universitarios',
    width: 1200,
    height: 630,
  },
  posts: {
    post1: {
      src: '/images/posts/post-1.webp',
      alt: 'Afiche editorial de Estudio Kaizen sobre el estrés universitario ante exposiciones y tesis',
      width: 960,
      height: 1200,
    },
    post2: {
      src: '/images/posts/post-2.webp',
      alt: 'Ficha visual 01 de Estudio Kaizen: redacción, aplicación de normas académicas y correcciones a tesis y documentos',
      width: 960,
      height: 1200,
    },
    post3: {
      src: '/images/posts/post-3.webp',
      alt: 'Ficha visual 02 de Estudio Kaizen mostrando una presentación de proyecto en portátil diseñada sin ningún uso de IA',
      width: 960,
      height: 1200,
    },
    post4: {
      src: '/images/posts/post-4.webp',
      alt: 'Ficha visual 03 de Estudio Kaizen mostrando edición de reels y contenido audiovisual en teléfono móvil',
      width: 960,
      height: 1200,
    },
    post5: {
      src: '/images/posts/post-5.webp',
      alt: 'Ilustración de Huhu sentado con el mensaje Haznos saber en qué podemos ayudarte de Estudio Kaizen',
      width: 960,
      height: 1200,
    },
    tarifasDerecho: {
      src: '/images/posts/tarifas-1.webp',
      alt: 'Lista de precios referenciales en dólares de Estudio Kaizen para tesis de Derecho por capítulos, preliminares y artículo',
    },
    tarifasIngenieria: {
      src: '/images/posts/tarifas-2.webp',
      alt: 'Lista de precios referenciales en dólares de Estudio Kaizen para tesis de Ingeniería por capítulos, preliminares y artículo',
    },
    tarifasDiseno: {
      src: '/images/posts/tarifas-3.webp',
      alt: 'Lista de precios referenciales en dólares de Estudio Kaizen para tesis de Diseño por capítulos, preliminares y artículo',
    },
    tarifasPasantias: {
      src: '/images/posts/informes-pasantias.webp',
      alt: 'Lista de precios referenciales en dólares de Estudio Kaizen para informes de pasantías del Capítulo I al Informe Final junto a Huhu',
    },
  },
} as const;

export const siteConfig = {
  name: 'Estudio Kaizen',
  instagramHandle: '@estudio.kaizen2026',
  instagramUrl: 'https://www.instagram.com/estudio.kaizen2026',
  email: 'estudiokaizen7@gmail.com',
  emailHref: 'mailto:estudiokaizen7@gmail.com',
  whatsappPlaceholderLabel: '[PLACEHOLDER: PUBLIC_WHATSAPP_NUMBER]',
  defaultWhatsAppMessage:
    'Hola, equipo de Estudio Kaizen. Vengo desde su página web y me gustaría recibir orientación sobre una entrega universitaria.',
  valueProposition:
    'Acompañamiento académico y de ofimática cercano y 100% humano para estudiantes — desde tesis y pasantías hasta Excel y diapositivas creativas sin IA — con atención directa por WhatsApp.',
  footer: {
    description:
      'Estudio Kaizen — Acompañamiento académico, ofimática y diseño de presentaciones sin IA para estudiantes universitarios.',
    navColumnTitle: 'Navegación',
    studentsColumnTitle: 'Estudiantes',
    contactColumnTitle: 'Contacto directo',
    instagramLabel: 'Instagram: @estudio.kaizen2026',
    emailLabel: 'Correo: estudiokaizen7@gmail.com',
    whatsappLabel: 'WhatsApp: Atención directa',
    legalNote:
      '© Estudio Kaizen. Todos los pagos y entregas se coordinan directamente con el equipo oficial.',
  },
  seoByRoute: {
    home: {
      title: 'Estudio Kaizen | Tesis, Pasantías y Diapositivas sin IA',
      description:
        'Acompañamiento académico 100% humano para universitarios: tesis por capítulos, informes de pasantías, Excel y diapositivas sin IA. Consulta por WhatsApp.',
      ogTitle: 'Estudio Kaizen — Acompañamiento académico humano para universitarios',
      ogDescription:
        'Tesis por capítulos, informes de pasantías, plantillas de Excel y diapositivas creativas sin IA. Habla con Huhu o escríbenos por WhatsApp.',
      ogImage: '/images/og-estudio-kaizen.png',
    },
    servicios: {
      title: 'Servicios Académicos, Excel y Tesis | Estudio Kaizen',
      description:
        'Explora nuestros servicios y tarifas referenciales en USD: tesis por capítulos, informes de pasantías, Excel, diapositivas sin IA y edición de videos.',
      ogTitle: 'Catálogo de Servicios y Tarifas Referenciales — Estudio Kaizen',
      ogDescription:
        'Revisa el desglose por capítulos en Derecho, Ingeniería, Diseño y Pasantías, además de Excel, diapositivas sin IA y edición audiovisual.',
      ogImage: '/images/og-estudio-kaizen.png',
    },
    nosotros: {
      title: 'Nosotros y Método Kaizen 100% Humano | Estudio Kaizen',
      description:
        'Conoce Estudio Kaizen y a Huhu: acompañamiento académico artesanal bajo mejora continua, entregas por capítulos y presentaciones creativas sin IA.',
      ogTitle: 'Filosofía Kaizen y Equipo Humano — Estudio Kaizen',
      ogDescription:
        'Trabajamos contigo capítulo a capítulo con criterio académico real, diseño artesanal sin IA y comunicación directa.',
      ogImage: '/images/og-estudio-kaizen.png',
    },
    contacto: {
      title: 'Contacto, WhatsApp y Preguntas Frecuentes | Estudio Kaizen',
      description:
        'Resuelve tus dudas sobre entregas por capítulos, normas académicas y coordinación directa. Escríbenos por WhatsApp, correo estudiokaizen7@gmail.com o síguenos en @estudio.kaizen2026.',
      ogTitle: 'Contacto Directo y Preguntas Frecuentes — Estudio Kaizen',
      ogDescription:
        '¿Dudas sobre cómo empezar tu capítulo, informe o presentación? Revisa nuestras preguntas frecuentes o consúltanos directo por WhatsApp.',
      ogImage: '/images/og-estudio-kaizen.png',
    },
    login: {
      title: 'Iniciar sesión | Estudio Kaizen',
      description:
        'Inicia sesión en tu cuenta de estudiante de Estudio Kaizen para revisar tu perfil académico e historial de consultas.',
      ogTitle: 'Iniciar sesión | Estudio Kaizen',
      ogDescription: 'Acceso a tu cuenta de estudiante en Estudio Kaizen.',
      ogImage: '/images/og-estudio-kaizen.png',
      noindex: true,
    },
    registro: {
      title: 'Crear cuenta de estudiante | Estudio Kaizen',
      description:
        'Crea tu cuenta gratuita de estudiante en Estudio Kaizen para guardar tu carrera e historial de servicios consultados.',
      ogTitle: 'Crear cuenta de estudiante | Estudio Kaizen',
      ogDescription: 'Registro de cuenta académica en Estudio Kaizen.',
      ogImage: '/images/og-estudio-kaizen.png',
      noindex: true,
    },
    miCuenta: {
      title: 'Mi cuenta e historial | Estudio Kaizen',
      description:
        'Panel privado del estudiante en Estudio Kaizen para actualizar perfil universitario y consultar historial de servicios.',
      ogTitle: 'Mi cuenta e historial | Estudio Kaizen',
      ogDescription: 'Panel de estudiante en Estudio Kaizen.',
      ogImage: '/images/og-estudio-kaizen.png',
      noindex: true,
    },
    notFound: {
      title: 'Página no encontrada (404) | Estudio Kaizen',
      description:
        'La ruta solicitada no existe. Regresa al inicio de Estudio Kaizen o explora nuestro catálogo de servicios académicos.',
      ogTitle: 'Página no encontrada (404) | Estudio Kaizen',
      ogDescription: 'Regresa al inicio de Estudio Kaizen o revisa nuestros servicios.',
      ogImage: '/images/og-estudio-kaizen.png',
      noindex: true,
    },
  } satisfies Record<string, RouteSeoMeta>,
} as const;

export const heroContent = {
  eyebrow: 'Estudio Kaizen · Acompañamiento académico artesanal',
  /** Variante A seleccionada oficialmente en specs/002-studio-kaizen/copy.md */
  headline:
    'Avanza en tu tesis, pasantías y exposiciones sin estrés y con acompañamiento 100% humano.',
  headlineHighlight: 'acompañamiento 100% humano.',
  headlinePrefix: 'Avanza en tu tesis, pasantías y exposiciones sin estrés y con ',
  /** Variantes B y C documentadas para pruebas A/B futuras */
  headlineVariants: {
    variantA:
      'Avanza en tu tesis, pasantías y exposiciones sin estrés y con acompañamiento 100% humano.',
    variantB:
      'Tus entregas universitarias paso a paso: redacción rigurosa y diapositivas creativas sin IA.',
    variantC:
      '¿Te sientes sin opciones con tu entrega final? Te guiamos capítulo a capítulo directo por WhatsApp.',
  },
  subtitle:
    'Te acompañamos capítulo a capítulo en la redacción, normas académicas, plantillas de Excel y diapositivas creativas hechas desde cero sin IA, con atención directa por WhatsApp.',
  primaryCta: {
    label: 'Explorar servicios y tarifas',
    href: '/servicios',
  },
  secondaryCta: {
    label: 'Ir a contacto',
    href: '/contacto',
  },
  frictionReducer:
    'Respuesta directa por WhatsApp · Avances por capítulo · Sin cobros automáticos en la web',
  huhuBubble:
    '¡Hola! Soy Huhu. Cuéntame en qué entrega estás trabajando y armamos tu consulta en menos de un minuto.',
  editorialStamps: [
    { label: 'Por capítulos', detail: 'Tesis y pasantías paso a paso' },
    { label: 'Diapositivas sin IA', detail: 'Diseño 100% artesanal' },
    { label: 'Trato directo', detail: 'Coordinación por WhatsApp' },
  ],
} as const;

export const thesisPricingSheets: readonly CareerPricingSheet[] = [
  {
    id: 'derecho',
    label: 'Tesis: Derecho',
    shortLabel: 'Derecho',
    heading: 'Tarifas referenciales · Tesis de Derecho',
    sourcePostImage: brandAssets.posts.tarifasDerecho.src,
    sourcePostAlt: brandAssets.posts.tarifasDerecho.alt,
    items: [
      { chapter: 'Capítulo I', priceUsd: '$25 USD' },
      { chapter: 'Capítulo II', priceUsd: '$45 USD' },
      { chapter: 'Capítulo III', priceUsd: '$40 USD', note: 'incluye instrumento' },
      { chapter: 'Capítulo IV', priceUsd: '$50 USD' },
      { chapter: 'Informe Final y Preliminares', priceUsd: '$25 USD' },
      { chapter: 'Artículo académico', priceUsd: '$25 USD' },
    ],
  },
  {
    id: 'ingenieria',
    label: 'Tesis: Ingeniería',
    shortLabel: 'Ingeniería',
    heading: 'Tarifas referenciales · Tesis de Ingeniería',
    sourcePostImage: brandAssets.posts.tarifasIngenieria.src,
    sourcePostAlt: brandAssets.posts.tarifasIngenieria.alt,
    items: [
      { chapter: 'Capítulo I', priceUsd: '$25 USD' },
      { chapter: 'Capítulo II', priceUsd: '$45 USD' },
      { chapter: 'Capítulo III', priceUsd: '$40 USD' },
      { chapter: 'Capítulo IV', priceUsd: '$55 USD' },
      { chapter: 'Informe Final y Preliminares', priceUsd: '$20 USD' },
      { chapter: 'Artículo académico', priceUsd: '$25 USD' },
    ],
  },
  {
    id: 'diseno',
    label: 'Tesis: Diseño',
    shortLabel: 'Diseño',
    heading: 'Tarifas referenciales · Tesis de Diseño',
    sourcePostImage: brandAssets.posts.tarifasDiseno.src,
    sourcePostAlt: brandAssets.posts.tarifasDiseno.alt,
    items: [
      { chapter: 'Capítulo I', priceUsd: '$25 USD' },
      { chapter: 'Capítulo II', priceUsd: '$45 USD' },
      { chapter: 'Capítulo III', priceUsd: '$40 USD' },
      { chapter: 'Capítulo IV', priceUsd: '$50 USD' },
      { chapter: 'Informe Final y Preliminares', priceUsd: '$25 USD' },
      { chapter: 'Artículo académico', priceUsd: '$25 USD' },
    ],
  },
];

export const internshipPricingSheet: CareerPricingSheet = {
  id: 'pasantias',
  label: 'Informes de Pasantías',
  shortLabel: 'Pasantías',
  heading: 'Tarifas referenciales · Informes de Pasantías',
  sourcePostImage: brandAssets.posts.tarifasPasantias.src,
  sourcePostAlt: brandAssets.posts.tarifasPasantias.alt,
  items: [
    { chapter: 'Capítulo I', priceUsd: '$15 USD' },
    { chapter: 'Capítulo II', priceUsd: '$20 USD' },
    { chapter: 'Capítulo III', priceUsd: '$20 USD' },
    { chapter: 'Informe Final', priceUsd: '$15 USD' },
  ],
};

export const allReferencePricingSheets: readonly CareerPricingSheet[] = [
  ...thesisPricingSheets,
  internshipPricingSheet,
];

export const servicesCatalog: readonly ServiceItem[] = [
  {
    slug: 'tesis',
    title: 'Corrección y realización de tesis',
    category: 'tesis',
    categoryLabel: 'Tesis',
    overviewBadge: 'Por capítulos',
    overviewSummary:
      'Redacción, estructura metodológica, aplicación de normas académicas y correcciones detalladas para Derecho, Ingeniería, Diseño y carreras afines.',
    badge: 'Por capítulos · Tarifas referenciales $20–$55 USD',
    shortDescription:
      'Te acompañamos desde el planteamiento del problema hasta el informe final y artículo académico, aplicando las normas metodológicas de tu universidad y atendiendo las observaciones de tu tutor.',
    deliverables: [
      'Redacción y estructuración académica por capítulos individuales o seguimiento integral.',
      'Aplicación rigurosa de normas de citación, referencias y formato institucional.',
      'Diseño de instrumento metodológico (cuando el capítulo lo requiere) y organización de preliminares.',
      'Corrección de fondo, estilo y coherencia a partir de las revisiones de tu jurado o tutor.',
    ],
    pricingSheets: thesisPricingSheets,
    extraCareerNote:
      '¿Estudias otra carrera universitaria? Escríbenos con la estructura de capítulos de tu facultad para darte tu tarifa exacta.',
    ctaLabel: 'Consultar por WhatsApp',
    whatsappTemplate:
      'Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero consultar por el servicio de Corrección y realización de tesis (carrera y capítulo a trabajar: ___).',
    supportImage: {
      src: brandAssets.posts.post2.src,
      alt: brandAssets.posts.post2.alt,
    },
  },
  {
    slug: 'informes-pasantias',
    title: 'Informes y trabajos de pasantías',
    category: 'pasantias',
    categoryLabel: 'Pasantías',
    overviewBadge: 'Capítulos e Informe Final',
    overviewSummary:
      'Organizamos y redactamos tus capítulos de pasantías y tu informe final con coherencia técnica y presentación impecable.',
    badge: 'Por etapas · Tarifas referenciales $15–$20 USD',
    shortDescription:
      'Transformamos tu experiencia práctica en un informe de pasantías claro, ordenado y alineado con el reglamento de tu institución, capítulo por capítulo hasta la entrega final.',
    deliverables: [
      'Redacción estructurada de cada capítulo según el manual de pasantías de tu universidad.',
      'Sistematización clara de actividades realizadas, objetivos cumplidos y aportes en la institución.',
      'Revisión ortotipográfica, formato de páginas preliminares, conclusiones y recomendaciones.',
      'Ajustes puntuales por capítulo para facilitar la aprobación de tu tutor académico y empresarial.',
    ],
    pricingSheets: [internshipPricingSheet],
    ctaLabel: 'Consultar por WhatsApp',
    whatsappTemplate:
      'Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero consultar por el servicio de Informes de pasantías (etapa o capítulo que necesito: ___).',
  },
  {
    slug: 'ofimatica-excel',
    title: 'Ofimática: Excel y documentos en Word',
    category: 'ofimatica',
    categoryLabel: 'Ofimática',
    overviewBadge: 'A medida · Cotización directa',
    overviewSummary:
      'Plantillas automatizadas en Excel, fórmulas bien estructuradas y elaboración o formato profesional de documentos en Word.',
    badge: 'Personalizado · A cotizar en USD',
    shortDescription:
      'Dejamos listas tus hojas de cálculo en Excel con fórmulas confiables y tus documentos en Word con redacción ordenada, índices, normas de formato y presentación impecable.',
    deliverables: [
      'Construcción de plantillas personalizadas en Excel adaptadas a tu enunciado o caso práctico.',
      'Configuración y depuración de fórmulas, funciones lógicas, búsquedas y tablas organizadas.',
      'Realización, maquetación y corrección de documentos en Word con tablas de contenido, estilos y normas académicas.',
      'Archivos editables listos para usar y explicación clara de cómo editar o ingresar tus datos.',
    ],
    customRateNote:
      'A cotizar en USD según la complejidad de las fórmulas, extensión del documento Word y cantidad de páginas u hojas.',
    ctaLabel: 'Consultar por WhatsApp',
    whatsappTemplate:
      'Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero cotizar un trabajo de Ofimática (Excel o documento en Word).',
  },
  {
    slug: 'diapositivas-creativas',
    title: 'Diapositivas dinámicas y creativas sin IA',
    category: 'ofimatica',
    categoryLabel: 'Ofimática',
    overviewBadge: '100% diseño humano · Cotización directa',
    overviewSummary:
      'Presentaciones visuales diseñadas a mano, sin plantillas robóticas ni uso de IA, pensadas para que defiendas tu tema con seguridad.',
    badge: '100% sin uso de IA · A cotizar en USD',
    shortDescription:
      'Diseñamos presentaciones originales desde cero — sin generadores automáticos de IA — para que tu exposición o defensa de tesis destaque con jerarquía visual, ritmo y personalidad propia.',
    deliverables: [
      'Diseño editorial y visual hecho 100% a mano, libre de plantillas genéricas generadas con IA.',
      'Síntesis visual de tus ideas clave para evitar diapositivas saturadas de texto.',
      'Transiciones dinámicas, diagramas limpios y paleta cromática acorde a tu tema o carrera.',
      'Archivo listo para proyectar y exponer con total confianza frente a tu jurado o clase.',
    ],
    customRateNote:
      'A cotizar en USD según cantidad de láminas y nivel de animación requerido.',
    ctaLabel: 'Consultar por WhatsApp',
    whatsappTemplate:
      'Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero cotizar Diapositivas dinámicas y creativas sin IA para mi exposición o defensa.',
    supportImage: {
      src: brandAssets.posts.post3.src,
      alt: brandAssets.posts.post3.alt,
    },
  },
  {
    slug: 'edicion-videos',
    title: 'Edición de videos y contenido audiovisual',
    category: 'audiovisual',
    categoryLabel: 'Audiovisual',
    overviewBadge: 'Reels y proyectos · Cotización directa',
    overviewSummary:
      'Edición dinámica de videos académicos, exposiciones grabadas y reels creativos con ritmo limpio y cuidado visual.',
    badge: 'Reels y proyectos · A cotizar en USD',
    shortDescription:
      'Editamos videos dinámicos para presentaciones universitarias, proyectos audiovisuales o reels de marca personal y emprendimientos estudiantiles.',
    deliverables: [
      'Montaje limpio con cortes dinámicos, ritmo fluido y estructura narrativa clara.',
      'Integración cuidada de subtítulos, títulos en pantalla y recursos gráficos de apoyo.',
      'Ajuste de audio, música de acompañamiento y formato adaptado (vertical para reels u horizontal para exposición).',
      'Exportación en alta calidad lista para entregar en clase o publicar en redes.',
    ],
    customRateNote:
      'A cotizar en USD según duración del material y estilo de edición.',
    ctaLabel: 'Consultar por WhatsApp',
    whatsappTemplate:
      'Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero cotizar el servicio de Edición de videos y contenido audiovisual.',
    supportImage: {
      src: brandAssets.posts.post4.src,
      alt: brandAssets.posts.post4.alt,
    },
  },
];

export const servicesOverviewCopy = {
  eyebrow: 'Qué resolvemos contigo',
  title: 'Apoyo especializado para cada etapa de tu carrera',
  subtitle:
    'Elige el servicio que necesitas hoy. Puedes consultar un capítulo puntual, un informe completo o el apoyo visual para tu defensa.',
  footerLinkLabel: 'Consultar servicios',
  footerLinkHref: '/servicios',
} as const;

export const servicesPageCopy = {
  breadcrumbLabel: 'Servicios',
  eyebrow: 'Catálogo y tarifas referenciales',
  title: 'Servicios académicos, ofimática y diseño para tus entregas',
  subtitle:
    'Revisa los entregables de cada servicio y las tarifas referenciales en USD por capítulo. Si tienes sesión iniciada, cada consulta por WhatsApp queda guardada automáticamente en tu cuenta.',
  pricingDisclaimer:
    'Las tarifas mostradas en USD son referenciales según la estructura estándar por capítulos. El presupuesto final se confirma directamente por WhatsApp según extensión, normas exigidas y fecha de entrega.',
  filterAriaLabel: 'Filtrar servicios por categoría',
  filters: [
    { id: 'all' as ServiceFilterId, label: 'Todos' },
    { id: 'tesis' as ServiceFilterId, label: 'Tesis' },
    { id: 'pasantias' as ServiceFilterId, label: 'Pasantías' },
    { id: 'ofimatica' as ServiceFilterId, label: 'Ofimática' },
    { id: 'audiovisual' as ServiceFilterId, label: 'Audiovisual' },
  ],
  deliverablesHeading: 'Entregables incluidos',
  thesisCareerSelectorLabel: 'Selecciona tu carrera para ver tarifas por capítulo',
  chapterSheetHeading: 'Lista de Precios Referenciales',
  chapterConsultLabel: 'Consultar este capítulo',
  processingLabel: 'Registrando consulta y abriendo WhatsApp...',
  successStatusLabel: 'Abriendo tu chat en WhatsApp...',
  savedToAccountNotice: 'Guardado automáticamente en el historial de tu cuenta.',
  emptyFilterMessage:
    'No hay servicios en esta categoría por ahora. Selecciona "Todos" para ver el catálogo completo.',
  resetFilterLabel: 'Ver todos los servicios',
} as const;

export const howItWorksSteps: readonly HowItWorksStep[] = [
  {
    number: '01',
    title: 'Elige tu servicio o capítulo',
    description:
      'Revisa el catálogo con tarifas referenciales por área académica e identifica si necesitas un capítulo puntual, correcciones o diseño.',
  },
  {
    number: '02',
    title: 'Organiza tu pedido con Huhu (o crea tu cuenta)',
    description:
      'Usa nuestro asistente guiado para indicar tu carrera y urgencia. Si inicias sesión, guardamos automáticamente cada consulta en tu historial.',
  },
  {
    number: '03',
    title: 'Coordina directo con el equipo por WhatsApp',
    description:
      'Recibimos tu resumen claro en WhatsApp para revisar pautas, acordar fechas de entrega y definir la forma de pago directamente contigo.',
  },
];

export const howItWorksCopy = {
  eyebrow: 'Proceso simple y sin fricción',
  title: 'De la duda al primer avance en tres pasos',
  subtitle:
    'Sin formularios eternos ni pasarelas complicadas: conversamos contigo para entender exactamente qué exige tu universidad.',
  ctaLabel: 'Armar mi consulta con Huhu',
} as const;

export const kaizenPillars: readonly KaizenPillar[] = [
  {
    title: 'Trabajo artesanal sin IA genérica',
    description:
      'Redactamos, corregimos y diseñamos tus diapositivas de forma 100% humana, respetando tu voz, las pautas de tu tutor y las normas de tu facultad.',
  },
  {
    title: 'Avance modular por capítulos',
    description:
      'No tienes que contratar todo a ciegas. Avanzamos capítulo por capítulo para incorporar correcciones reales bajo el método Kaizen.',
  },
  {
    title: 'Trato cercano y transparente',
    description:
      'Hablas directamente con nuestro equipo por WhatsApp, correo (estudiokaizen7@gmail.com) o en @estudio.kaizen2026, con referencias claras antes de empezar.',
  },
];

export const kaizenDifferentiatorCopy = {
  eyebrow: 'Por qué Estudio Kaizen',
  title: 'Criterio humano y mejora continua frente al contenido genérico',
  subtitle:
    'Sabemos lo que está en juego en una entrega universitaria. Por eso cuidamos tanto el fondo académico como la presentación visual.',
  sheetBadge: 'Filosofía Kaizen · Paso a paso',
} as const;

export interface ShowcaseSlideItem {
  readonly src: string;
  readonly alt: string;
  readonly label: string;
}

export const anatomyShowcaseSlides: readonly ShowcaseSlideItem[] = Array.from(
  { length: 12 },
  (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return {
      src: `/images/slides/anatomia-corazon/slide-${num}.webp`,
      alt: `Lámina ${idx + 1} de 12 — Presentación Anatomía del Corazón diseñada 100% sin IA por Estudio Kaizen`,
      label: `Lámina ${idx + 1} de 12`,
    };
  }
);

export const homeCtaBannerCopy = {
  title: 'Guarda tu historial académico y consulta cuando lo necesites',
  subtitle:
    'Crea tu cuenta gratuita de estudiante para tener tu perfil listo y llevar el registro ordenado de todos los capítulos y servicios que consultes.',
  primaryCtaLabel: 'Crear mi cuenta de estudiante',
  primaryCtaHref: '/registro',
  secondaryCtaLabel: 'Consultar directo por WhatsApp',
} as const;

export const aboutContent = {
  breadcrumbLabel: 'Nosotros',
  story: {
    eyebrow: 'Nuestra filosofía de trabajo',
    title: 'Mejora continua y calidez humana en cada entrega universitaria',
    subtitle:
      'Estudio Kaizen nació para acompañar a estudiantes que necesitan orden, rigor metodológico y diseño auténtico cuando los plazos aprietan.',
    paragraphs: [
      'La palabra japonesa Kaizen significa mejorar de forma constante, paso a paso. Aplicamos ese mismo principio a nuestro trabajo, siempre buscamos estar a la altura, prestando apoyo también en tu vida académica; en lugar de que te abrumes con todo un proyecto de golpe, somos ese refuerzo que necesitas.',
      'Creemos que cada proyecto, tesis, informe de pasantías o cualquier idea necesita un trabajo de calidad y el mejor resultado. Por eso trabajamos de manera cercana contigo, escuchando las exigencias específicas de tu universidad o visión personal, cuidando cada detalle.',
    ],
  },
  craftAndHuhu: {
    eyebrow: 'Nuestro sello artesanal',
    title: 'Hecho por personas reales, guiado por Huhu',
    noAiBlock: {
      title: 'Cero textos robóticos ni diapositivas clonadas',
      body: 'Los jurados y docentes reconocen al instante una presentación hecha con plantillas automáticas de IA. En Estudio Kaizen redactamos, aplicamos normas y diseñamos tus diapositivas de forma artesanal para que tu entrega refleje coherencia, criterio propio y cuidado estético.',
    },
    huhuBlock: {
      title: 'Huhu, tu guía nocturno de estudio',
      body: 'Con sus lentes redondos y su corbatín, Huhu representa la paciencia, la observación atenta y la claridad en medio del estrés universitario. Lo encontrarás en toda nuestra plataforma listo para ayudarte a organizar tu consulta en segundos y conectarte directo con nuestro equipo.',
      ctaLabel: 'Conversar con Huhu',
    },
  },
  academicAreas: {
    eyebrow: 'Carreras y disciplinas',
    title: 'Experiencia adaptada a las exigencias de tu facultad',
    subtitle:
      'Adaptamos el enfoque metodológico, el formato documental y el estilo visual según el área de estudio:',
    items: [
      {
        title: 'Derecho y Ciencias Jurídicas',
        description:
          'Estructuración documental rigurosa, análisis normativo, capítulos metodológicos con instrumento, preliminares y artículos académicos.',
      },
      {
        title: 'Ingeniería y Ciencias Aplicadas',
        description:
          'Orden técnico en capítulos de proyecto, sistematización de resultados, tablas, plantillas en Excel e informes de pasantías.',
      },
      {
        title: 'Diseño y Carreras Creativas',
        description:
          'Investigación proyectual bien estructurada acompañada de diapositivas y piezas audiovisuales con dirección estética cuidada.',
      },
      {
        title: 'Otras carreras universitarias y técnicas',
        description:
          '¿Cursas Administración, Educación, Salud, Comunicación u otra área? Revisamos el manual de tu universidad por WhatsApp para acompañarte a medida.',
      },
    ] satisfies readonly AcademicAreaCard[],
  },
  ctaBanner: {
    title: '¿Listo para dar el siguiente paso en tu entrega?',
    subtitle:
      'Explora nuestras tarifas referenciales por capítulo o escríbenos hoy mismo para revisar las pautas de tu trabajo.',
    primaryCtaLabel: 'Ver catálogo de servicios',
    primaryCtaHref: '/servicios',
    secondaryCtaLabel: 'Consultar por WhatsApp',
  },
} as const;

export const faqItems: readonly FaqItem[] = [
  {
    id: 'faq-modular-capitulos',
    question: '¿Tengo que encargar la tesis o el informe completo desde el inicio?',
    answer:
      'No. Trabajamos de forma modular por capítulos o etapas (Capítulo I, II, III, IV, Informe Final o Artículo). Puedes solicitar apoyo en un solo capítulo puntual, pedir correcciones sobre un avance que ya tengas o avanzar progresivamente a tu ritmo.',
  },
  {
    id: 'faq-precio-exacto',
    question: '¿Cómo sé cuál será el precio exacto de mi trabajo?',
    answer:
      'En nuestra página de Servicios encontrarás las tarifas referenciales en USD por capítulo para Derecho, Ingeniería, Diseño e Informes de Pasantías. Para otras carreras, Excel, diapositivas o edición de video, revisamos tus pautas por WhatsApp y te confirmamos el monto exacto antes de comenzar.',
  },
  {
    id: 'faq-diapositivas-sin-ia',
    question: '¿Realmente diseñan las diapositivas sin usar inteligencia artificial?',
    answer:
      'Sí. Todas nuestras presentaciones se estructuran y diseñan de forma 100% artesanal por nuestro equipo, sin generadores automáticos de diapositivas con IA. Así garantizamos láminas originales, claras y alineadas con lo que vas a defender oralmente.',
  },
  {
    id: 'faq-pagos-whatsapp',
    question: '¿Cómo y dónde se realizan los pagos?',
    answer:
      'No cobramos de forma automática dentro de esta página web. Toda coordinación de pago, entregas parciales y métodos disponibles se acuerda directamente con los dueños de Estudio Kaizen en nuestro chat oficial de WhatsApp.',
  },
  {
    id: 'faq-informacion-necesaria',
    question: '¿Qué información debo tener a mano al escribirles por WhatsApp?',
    answer:
      'Para darte una respuesta precisa desde el primer momento, te recomendamos indicarnos tu carrera, el servicio o capítulo que necesitas, las normas o manual exigido por tu universidad y la fecha aproximada en que debes entregar.',
  },
  {
    id: 'faq-cuenta-opcional',
    question: '¿Es obligatorio crear una cuenta en la web para consultar?',
    answer:
      'No es obligatorio: puedes escribirnos por WhatsApp en cualquier momento. Sin embargo, crear tu cuenta gratuita de estudiante te permite guardar tu carrera, tus datos de contacto y llevar un historial ordenado de todos los servicios que has consultado para retomarlos con un clic.',
  },
];

export const contactContent = {
  breadcrumbLabel: 'Contacto',
  eyebrow: 'Atención directa y humana',
  title: 'Haznos saber en qué podemos ayudarte hoy',
  subtitle:
    'Escríbenos directamente para contarnos sobre tu capítulo, informe, archivo de Excel o exposición. Respondemos de forma personalizada para orientarte sin compromiso.',
  cards: {
    whatsapp: {
      title: 'Consulta directa por WhatsApp',
      description:
        'El canal más rápido para contarnos sobre tu proyecto, documento, presentación, archivo de Excel o entrega académica, consultar disponibilidad y coordinar paso a paso.',
      visibleMetaPrefix: 'Atención personalizada',
      ctaLabel: 'Abrir chat en WhatsApp',
    },
    instagram: {
      title: 'Síguenos en Instagram',
      description:
        'Conoce nuestros posts informativos, listas de precios referenciales y novedades en nuestra cuenta oficial.',
      visibleMeta: '@estudio.kaizen2026',
      ctaLabel: 'Visítanos en',
      href: 'https://www.instagram.com/estudio.kaizen2026',
    },
    email: {
      title: 'Escríbenos por correo electrónico',
      description:
        'Si prefieres enviarnos detalles, documentos o consultas sobre tu proyecto o entrega, puedes escribirnos directamente a nuestro correo oficial.',
      visibleMeta: 'estudiokaizen7@gmail.com',
      ctaLabel: 'Enviar correo electrónico',
      href: 'mailto:estudiokaizen7@gmail.com',
    },
  },
  faqSection: {
    eyebrow: 'Resolvemos tus dudas',
    title: 'Preguntas frecuentes antes de iniciar tu trabajo',
    subtitle: 'Transparencia total desde el primer mensaje para que trabajes con tranquilidad.',
  },
  accountInvite: {
    title: '¿Quieres llevar el registro de tus consultas académicas?',
    body: 'Regístrate en menos de un minuto con tu correo o con Google para guardar tu perfil universitario y tu historial de servicios consultados.',
    primaryCtaLabel: 'Crear mi cuenta gratuita',
    primaryCtaHref: '/registro',
    secondaryLinkLabel: 'Ya tengo cuenta: Iniciar sesión',
    secondaryLinkHref: '/login',
  },
} as const;

export const chatbotFlow = {
  launcherAriaLabel: 'Hablar con Huhu, asistente de Estudio Kaizen',
  launcherPillText: '¿Dudas con tu entrega? Habla con Huhu',
  dialogTitle: 'Huhu · Guía de Estudio Kaizen',
  dialogSubtitle: 'Te ayudo a armar tu consulta en 4 pasos rápidos',
  closeAriaLabel: 'Cerrar asistente de Huhu',
  step1: {
    huhuMessage:
      '¡Hola! Soy Huhu. Respira, que vamos paso a paso. ¿En cuál de estos servicios necesitas que te apoyemos hoy?',
    services: [
      { slug: 'tesis', label: 'Corrección y realización de tesis' },
      { slug: 'informes-pasantias', label: 'Informes y trabajos de pasantías' },
      { slug: 'ofimatica-excel', label: 'Ofimática: Excel (plantillas y fórmulas)' },
      { slug: 'diapositivas-creativas', label: 'Diapositivas dinámicas sin IA' },
      { slug: 'edicion-videos', label: 'Edición de videos / audiovisual' },
    ] satisfies readonly ChatbotServiceOption[],
  },
  step2: {
    huhuMessage: '¡Excelente elección! ¿Para qué carrera o área académica es tu entrega?',
    quickCareers: ['Derecho', 'Ingeniería', 'Diseño'] as const,
    otherOptionLabel: 'Otra carrera universitaria',
    otherInputLabel: 'Escribe tu carrera o área universitaria',
    otherInputPlaceholder: 'Escribe tu carrera, ej. Administración, Educación...',
    otherInputError: 'Indica tu carrera o área de estudio (mínimo 2 caracteres).',
    savedCareerPrefix: 'Usar mi carrera guardada:',
    nextLabel: 'Continuar al siguiente paso',
    backLabel: '← Cambiar servicio',
  },
  step3: {
    huhuMessage: 'Entendido. ¿Para cuándo necesitas tener listo este avance o entrega?',
    urgencies: [
      'Urgente (entrega esta misma semana)',
      'Próxima entrega (en 2 a 3 semanas)',
      'Con tiempo (planificando por capítulos)',
      'Solo quiero conocer precios y disponibilidad',
    ] as const,
    backLabel: '← Cambiar carrera',
  },
  step4: {
    huhuMessage:
      "¡Casi listo! Si quieres, agrega un detalle breve (por ejemplo: 'Capítulo II y normas APA' o '15 diapositivas para defensa') y abrimos tu chat directo en WhatsApp.",
    notesField: {
      label: 'Detalle adicional sobre tu entrega (opcional)',
      placeholder: 'Ej. Necesito el Capítulo III con instrumento, normas de mi facultad...',
      helper: 'Máximo 280 caracteres.',
      error: 'Resume tu nota en 280 caracteres o menos.',
    } satisfies FormFieldCopy,
    previewHeading: 'Vista previa de tu resumen para WhatsApp',
    authenticatedNotice:
      'Guardaremos esta consulta automáticamente en el historial de tu cuenta.',
    guestNotice:
      'Puedes continuar directo a WhatsApp sin registrarte, o iniciar sesión si deseas guardar esta consulta en tu historial.',
    submitIdleLabel: 'Abrir mi consulta en WhatsApp',
    submitProcessingLabel: 'Preparando tu resumen para WhatsApp...',
    submitSuccessMessage:
      '¡Listo! Se abrió WhatsApp con tu resumen prellenado. Si no se abrió automáticamente, usa el enlace directo abajo.',
    placeholderNumberWarning:
      'El número oficial de WhatsApp está pendiente de configuración. Copia tu resumen listo abajo o escríbenos a estudiokaizen7@gmail.com o en @estudio.kaizen2026.',
    directLinkLabel: 'Abrir enlace directo de WhatsApp',
    copySummaryLabel: 'Copiar resumen al portapapeles',
    copiedSummaryLabel: '¡Resumen copiado!',
    resetLabel: 'Reiniciar pasos con Huhu',
    backLabel: '← Cambiar urgencia',
  },
} as const;

export function formatHuhuWhatsAppMessage(params: {
  readonly serviceName: string;
  readonly careerContext: string;
  readonly urgency: string;
  readonly notes?: string;
  readonly studentName?: string;
}): string {
  const cleanNotes = params.notes?.trim() ? params.notes.trim() : 'Sin detalle adicional';
  const lines = [
    'Hola, equipo de Estudio Kaizen. Armé mi consulta con Huhu en la web:',
    `• Servicio: ${params.serviceName}`,
    `• Carrera / Área: ${params.careerContext}`,
    `• Urgencia: ${params.urgency}`,
    `• Detalle: ${cleanNotes}`,
  ];
  if (params.studentName?.trim()) {
    lines.push(`• Estudiante: ${params.studentName.trim()}`);
  }
  lines.push('¿Me podrían orientar con los pasos a seguir y disponibilidad?');
  return lines.join('\n');
}

export const formFieldsCopy = {
  name: {
    label: 'Nombre y apellido',
    placeholder: 'Ej. Valeria Méndez',
    helper: 'Tal como quieres que te llamemos por WhatsApp.',
    error: 'Ingresa tu nombre y apellido (mínimo 2 caracteres).',
  } satisfies FormFieldCopy,
  email: {
    label: 'Correo electrónico',
    placeholder: 'tu.correo@universidad.edu',
    helper: 'Lo usarás para iniciar sesión en tu cuenta.',
    error: 'Ingresa un correo electrónico válido (ejemplo: nombre@dominio.com).',
  } satisfies FormFieldCopy,
  phone: {
    label: 'Número de teléfono / WhatsApp',
    placeholder: 'Ej. +58 412 0000000',
    helper: 'Incluye el código de país para coordinar más rápido.',
    error: 'Ingresa un número de teléfono válido (entre 7 y 20 dígitos).',
  } satisfies FormFieldCopy,
  career: {
    label: 'Carrera o área de estudio',
    placeholder: 'Ej. Derecho, Ingeniería Industrial, Diseño Gráfico',
    helper: 'Nos ayuda a mostrarte referencias acordes a tu facultad.',
    error: 'Indica tu carrera o área de estudio (mínimo 2 caracteres).',
  } satisfies FormFieldCopy,
  password: {
    label: 'Contraseña',
    placeholder: 'Mínimo 8 caracteres',
    helper: 'Usa al menos 8 caracteres combinando letras y números.',
    error: 'La contraseña debe tener al menos 8 caracteres.',
  } satisfies FormFieldCopy,
  passwordToggle: {
    show: 'Mostrar contraseña',
    hide: 'Ocultar contraseña',
  },
} as const;

export const authCopy = {
  backToHomeLabel: '← Volver al inicio',
  editorialPanel: {
    badge: 'Cuenta académica gratuita',
    title: 'Tu espacio académico en orden',
    subtitle:
      'Acompañado por Huhu, mantén organizadas todas tus consultas de tesis, pasantías, Excel y diapositivas.',
    benefits: [
      'Guarda tu carrera y teléfono para no repetir datos en cada consulta.',
      'Registra automáticamente en tu historial cada servicio consultado por WhatsApp.',
      'Retoma cualquier capítulo o cotización anterior en un solo clic.',
    ],
  },
  google: {
    loginIdle: 'Continuar con Google',
    registerIdle: 'Registrarse con Google',
    processing: 'Conectando con Google...',
    success: 'Cuenta verificada con Google. Entrando...',
    errorFallback:
      'No se pudo completar el acceso con Google. Intenta de nuevo o ingresa con tu correo y contraseña.',
    unconfiguredNotice:
      'El acceso rápido con Google aún no está activado en este entorno. Usa tu correo y contraseña para continuar.',
  },
  login: {
    title: 'Bienvenido de vuelta a Estudio Kaizen',
    subtitle:
      'Inicia sesión para acceder a tu perfil universitario y revisar tu historial de servicios consultados.',
    divider: 'o ingresa con tu correo electrónico',
    submitIdle: 'Iniciar sesión en mi cuenta',
    submitProcessing: 'Verificando tus credenciales...',
    submitSuccess: 'Sesión iniciada. Redirigiendo a tu cuenta...',
    error401:
      'El correo o la contraseña no coinciden. Revisa tus datos e inténtalo de nuevo.',
    error429:
      'Demasiados intentos seguidos. Espera un minuto antes de volver a intentar.',
    errorNetwork:
      'No pudimos conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.',
    footerPrompt: '¿Aún no tienes cuenta de estudiante?',
    footerLinkLabel: 'Crear cuenta gratis',
    footerLinkHref: '/registro',
  },
  register: {
    title: 'Crea tu cuenta de estudiante',
    subtitle:
      'Guarda tu carrera y mantén organizado el historial de cada tesis, informe o presentación que consultes con nosotros.',
    divider: 'o completa tus datos académicos',
    submitIdle: 'Crear mi cuenta de estudiante',
    submitProcessing: 'Creando tu cuenta de estudiante...',
    submitSuccess: '¡Cuenta creada con éxito! Te llevamos a tu panel...',
    privacyNote:
      'Usamos tus datos únicamente para personalizar tus consultas académicas. Nunca compartimos tu información con terceros.',
    error409:
      'Ya existe una cuenta con este correo. Inicia sesión o continúa con Google.',
    error429:
      'Demasiados intentos seguidos. Espera un minuto antes de volver a intentar.',
    errorNetwork:
      'No pudimos conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.',
    footerPrompt: '¿Ya tienes una cuenta registrada?',
    footerLinkLabel: 'Iniciar sesión',
    footerLinkHref: '/login',
  },
} as const;

export const accountCopy = {
  topbarSectionLabel: 'Mi cuenta',
  exploreServicesLabel: 'Explorar servicios',
  exploreServicesHref: '/servicios',
  title: 'Mi cuenta de estudiante',
  greetingPrefix: 'Hola,',
  subtitle:
    'Mantén actualizados tus datos académicos y retoma cualquiera de tus consultas anteriores con un solo clic.',
  logoutIdle: 'Cerrar sesión',
  logoutProcessing: 'Cerrando sesión...',
  profile: {
    title: 'Mis datos académicos y de contacto',
    description:
      'Esta información nos ayuda a prellenar tus futuras consultas con Huhu y el catálogo.',
    readonlyEmailHelper: 'El correo de tu cuenta no se puede modificar.',
    verifiedBadge: 'Cuenta activa',
    submitIdle: 'Guardar cambios del perfil',
    submitProcessing: 'Guardando tus datos...',
    submitSuccess: 'Tus datos académicos se actualizaron correctamente.',
    submitError:
      'No pudimos guardar los cambios de tu perfil. Revisa los campos marcados e inténtalo otra vez.',
  },
  history: {
    title: 'Historial de servicios consultados',
    description:
      'Cada vez que consultas un servicio desde el catálogo o desde el asistente Huhu con tu sesión activa, guardamos el registro aquí.',
    newConsultationLabel: '+ Nueva consulta con Huhu',
    loadingLabel: 'Cargando tu historial de consultas...',
    errorLabel:
      'No pudimos cargar tu historial en este momento. Recarga la página para reintentar.',
    retryButtonLabel: 'Reintentar carga',
    datePrefix: 'Consultado el',
    sourceLabels: {
      catalog: 'Desde el catálogo',
      chatbot: 'Con el asistente Huhu',
    },
    careerPrefix: 'Carrera / Área:',
    urgencyPrefix: 'Urgencia:',
    notesPrefix: 'Nota:',
    reconsultIdle: 'Volver a consultar por WhatsApp',
    reconsultSuccess: 'Abriendo WhatsApp con los datos de tu consulta...',
    empty: {
      title: 'Aún no tienes consultas registradas en tu historial',
      description:
        'Explora nuestro catálogo de servicios o conversa con Huhu. Cuando abras una consulta hacia WhatsApp con tu sesión iniciada, aparecerá guardada aquí automáticamente.',
      primaryCtaLabel: 'Explorar catálogo de servicios',
      primaryCtaHref: '/servicios',
      secondaryCtaLabel: 'Iniciar consulta con Huhu',
    },
  },
} as const;

export const notFoundCopy = {
  eyebrow: 'Error 404 · Ruta no encontrada',
  title: 'Huhu buscó en todos los apuntes, pero esta página no existe',
  subtitle:
    'Es posible que el enlace haya cambiado o esté mal escrito. Regresa al inicio o revisa directamente nuestros servicios académicos.',
  primaryCtaLabel: 'Volver a la página de inicio',
  primaryCtaHref: '/',
  secondaryCtaLabel: 'Ver catálogo de servicios',
  secondaryCtaHref: '/servicios',
} as const;
