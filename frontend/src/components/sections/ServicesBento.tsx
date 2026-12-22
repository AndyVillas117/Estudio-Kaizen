import { useRef, useState } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  FileText,
  Film,
  Loader2,
  Presentation,
  Table2,
} from 'lucide-react';
import {
  servicesCatalog,
  servicesOverviewCopy,
  servicesPageCopy,
  siteConfig,
  type ServiceItem,
} from '../../data/content';
import { consultViaWhatsApp } from '../../lib/whatsapp';
import { InstagramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import InteractiveTiltedCard from '../ui/InteractiveTiltedCard';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getServiceIcon(slug: string) {
  switch (slug) {
    case 'tesis':
      return BookOpenCheck;
    case 'informes-pasantias':
      return FileText;
    case 'ofimatica-excel':
      return Table2;
    case 'diapositivas-creativas':
      return Presentation;
    case 'edicion-videos':
      return Film;
    default:
      return BookOpenCheck;
  }
}

function getIconContainerStyle(slug: string): string {
  switch (slug) {
    case 'informes-pasantias':
      return 'bg-[rgba(140,89,70,0.10)] text-[var(--color-brand)] border border-[rgba(140,89,70,0.16)]';
    case 'ofimatica-excel':
      return 'bg-[rgba(214,166,181,0.32)] text-[#6C3449] border border-[rgba(197,143,161,0.38)]';
    case 'diapositivas-creativas':
      return 'bg-[rgba(191,128,151,0.22)] text-[#6C3449] border border-[rgba(191,128,151,0.3)]';
    case 'edicion-videos':
      return 'bg-[rgba(191,135,115,0.18)] text-[var(--color-brand-hover)] border border-[rgba(191,135,115,0.28)]';
    default:
      return 'bg-[rgba(140,89,70,0.10)] text-[var(--color-brand)] border border-[rgba(140,89,70,0.16)]';
  }
}

interface CardActionState {
  readonly slug: string | null;
  readonly savedSlug: string | null;
}

export default function ServicesBento() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Parallax sutil diferencial entre filas al scrollear por los servicios
  const rowOneY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [18, -14]);
  const rowTwoY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [30, -22]);

  const [actionState, setActionState] = useState<CardActionState>({
    slug: null,
    savedSlug: null,
  });

  async function handleConsult(service: ServiceItem) {
    if (actionState.slug === service.slug) return;
    setActionState((prev) => ({ ...prev, slug: service.slug }));

    const result = await consultViaWhatsApp({
      serviceSlug: service.slug,
      serviceName: service.title,
      source: 'catalog',
      message: service.whatsappTemplate,
    });

    if (result.savedConsultation) {
      setActionState({ slug: null, savedSlug: service.slug });
      window.setTimeout(() => {
        setActionState((prev) =>
          prev.savedSlug === service.slug ? { ...prev, savedSlug: null } : prev
        );
      }, 3600);
    } else {
      setActionState((prev) => ({ ...prev, slug: null }));
    }
  }

  const tesisService = servicesCatalog[0];
  const pasantiasService = servicesCatalog[1];
  const secondaryServices = servicesCatalog.slice(2, 5);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={containerRef} className="space-y-6">
        {/* FILA 1 (7 + 5 columnas) con transición ligada al scroll */}
        <motion.div
          style={{ y: rowOneY }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Tarjeta protagonista Tesis en Rosado Pastel Opaco (#D6A6B5) */}
          {tesisService && (
            <motion.article
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
              className="lg:col-span-7 flex"
            >
              <InteractiveTiltedCard
                spotlightColor="rgba(253, 249, 244, 0.36)"
                maxTilt={4}
                className="group flex flex-col justify-between rounded-3xl border border-[rgba(197,143,161,0.65)] bg-[var(--color-rose-pastel)] p-8 text-[var(--color-rose-ink)] shadow-[0_24px_54px_-22px_rgba(142,82,103,0.42)] transition-colors duration-300 hover:border-[rgba(142,82,103,0.65)]"
              >
                {/* Micro-geometría sutil en la esquina superior derecha */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 220"
                  fill="none"
                  className="pointer-events-none absolute -top-6 -right-6 h-52 w-52 text-[#FDF9F4] opacity-[0.34] transition-transform duration-500 ease-out group-hover:scale-105"
                >
                  <circle cx="136" cy="84" r="68" stroke="currentColor" strokeWidth="1.2" />
                  <circle
                    cx="136"
                    cy="84"
                    r="44"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                  <path
                    d="M96 146H176M110 162H164"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M136 52L141 79L168 84L141 89L136 116L131 89L104 84L131 79L136 52Z"
                    fill="currentColor"
                    fillOpacity="0.45"
                  />
                </svg>

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(253,249,244,0.55)] bg-[rgba(253,249,244,0.45)] text-[var(--color-ink-strong)]">
                      <BookOpenCheck className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                    </span>

                    <span className="text-xs font-bold tracking-wide text-[var(--color-rose-ink-muted)]">
                      {tesisService.overviewBadge}
                    </span>
                  </div>

                  <h3 className="mt-7 max-w-[22ch] font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold leading-[1.18] tracking-[-0.015em] text-[var(--color-ink-strong)]">
                    {tesisService.title}
                  </h3>

                  <p className="mt-3.5 max-w-[54ch] text-base leading-relaxed text-[var(--color-rose-ink-muted)]">
                    {tesisService.overviewSummary}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {['Derecho', 'Ingeniería', 'Diseño', 'Capítulos I–IV'].map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full border border-[rgba(44,30,26,0.14)] bg-[rgba(253,249,244,0.52)] px-3 py-1 text-xs font-semibold text-[var(--color-ink-strong)]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 mt-8 border-t border-[rgba(44,30,26,0.12)] pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <a
                      href="/servicios"
                      className="group/link inline-flex min-h-11 items-center gap-2 rounded-xl py-1.5 text-sm font-semibold text-[var(--color-ink-strong)] transition-colors hover:text-[var(--color-brand-hover)]"
                    >
                      <span>Consultar precios</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1"
                        aria-hidden="true"
                      />
                    </a>

                    <div className="flex items-center gap-2">
                      <a
                        href={siteConfig.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Ver ${siteConfig.instagramHandle} en Instagram`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(44,30,26,0.18)] bg-[rgba(253,249,244,0.58)] text-[var(--color-ink-strong)] transition-all duration-200 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand)] hover:text-[#FDF9F4]"
                      >
                        <InstagramIcon className="h-4.5 w-4.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleConsult(tesisService)}
                        disabled={actionState.slug === tesisService.slug}
                        aria-busy={actionState.slug === tesisService.slug}
                        aria-label={`Consultar ${tesisService.title} por WhatsApp`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(44,30,26,0.18)] bg-[rgba(253,249,244,0.58)] text-[var(--color-ink-strong)] transition-all duration-200 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand)] hover:text-[#FDF9F4] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionState.slug === tesisService.slug ? (
                          <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <WhatsAppIcon className="h-4.5 w-4.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {actionState.savedSlug === tesisService.slug && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-strong)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{servicesPageCopy.savedToAccountNotice}</span>
                    </p>
                  )}
                </div>
              </InteractiveTiltedCard>
            </motion.article>
          )}

          {/* Derecha (5 columnas): Informes y trabajos de pasantías */}
          {pasantiasService && (
            <motion.article
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
              className="lg:col-span-5 flex"
            >
              <InteractiveTiltedCard
                spotlightColor="rgba(214, 166, 181, 0.28)"
                maxTilt={4.5}
                className="group flex flex-col justify-between rounded-3xl border border-[rgba(140,89,70,0.16)] bg-[rgba(253,249,244,0.86)] p-8 backdrop-blur-sm shadow-[0_14px_36px_-18px_rgba(44,30,26,0.14)] transition-colors duration-300 hover:border-[rgba(197,143,161,0.58)]"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${getIconContainerStyle(pasantiasService.slug)}`}
                    >
                      <FileText className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                    </span>

                    <span className="text-xs font-semibold text-[var(--color-ink-muted)]">
                      {pasantiasService.overviewBadge}
                    </span>
                  </div>

                  <h3 className="mt-7 font-display text-[clamp(1.3125rem,1.15rem+0.6vw,1.625rem)] font-semibold leading-[1.24] text-[var(--color-ink-strong)]">
                    {pasantiasService.title}
                  </h3>

                  <p className="mt-3 max-w-prose text-[0.9375rem] leading-relaxed text-[var(--color-ink-muted)]">
                    {pasantiasService.overviewSummary}
                  </p>
                </div>

                <div className="relative z-10 mt-8 border-t border-[rgba(140,89,70,0.12)] pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <a
                      href="/servicios"
                      className="group/link inline-flex min-h-11 items-center gap-2 rounded-xl py-1.5 text-sm font-semibold text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-hover)]"
                    >
                      <span>Consultar precios</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1"
                        aria-hidden="true"
                      />
                    </a>

                    <div className="flex items-center gap-2">
                      <a
                        href={siteConfig.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Ver ${siteConfig.instagramHandle} en Instagram`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(142,82,103,0.24)] bg-[rgba(214,166,181,0.24)] text-[var(--color-whatsapp)] transition-all duration-200 hover:border-[var(--color-whatsapp)] hover:bg-[var(--color-whatsapp)] hover:text-[#FDF9F4]"
                      >
                        <InstagramIcon className="h-4.5 w-4.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleConsult(pasantiasService)}
                        disabled={actionState.slug === pasantiasService.slug}
                        aria-busy={actionState.slug === pasantiasService.slug}
                        aria-label={`Consultar ${pasantiasService.title} por WhatsApp`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(142,82,103,0.24)] bg-[rgba(214,166,181,0.24)] text-[var(--color-whatsapp)] transition-all duration-200 hover:border-[var(--color-whatsapp)] hover:bg-[var(--color-whatsapp)] hover:text-[#FDF9F4] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionState.slug === pasantiasService.slug ? (
                          <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <WhatsAppIcon className="h-4.5 w-4.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {actionState.savedSlug === pasantiasService.slug && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-whatsapp)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{servicesPageCopy.savedToAccountNotice}</span>
                    </p>
                  )}
                </div>
              </InteractiveTiltedCard>
            </motion.article>
          )}
        </motion.div>

        {/* FILA 2 (4 + 4 + 4 columnas) con transición diferencial al scrollear */}
        <motion.div
          style={{ y: rowTwoY }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {secondaryServices.map((service, idx) => {
            const Icon = getServiceIcon(service.slug);
            const isBusy = actionState.slug === service.slug;
            const isSaved = actionState.savedSlug === service.slug;

            return (
              <motion.article
                key={service.slug}
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.62,
                  delay: 0.08 + idx * 0.09,
                  ease: EDITORIAL_EASE,
                }}
                className="lg:col-span-4 flex"
              >
                <InteractiveTiltedCard
                  spotlightColor="rgba(214, 166, 181, 0.26)"
                  maxTilt={5}
                  className="group flex flex-col justify-between rounded-3xl border border-[rgba(140,89,70,0.16)] bg-[rgba(253,249,244,0.86)] p-8 backdrop-blur-sm shadow-[0_14px_36px_-18px_rgba(44,30,26,0.12)] transition-colors duration-300 hover:border-[rgba(197,143,161,0.58)]"
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${getIconContainerStyle(service.slug)}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>

                      <span className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                        {service.overviewBadge}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-[clamp(1.1875rem,1.08rem+0.4vw,1.375rem)] font-semibold leading-[1.28] text-[var(--color-ink-strong)]">
                      {service.title}
                    </h3>

                    <p className="mt-2.5 max-w-prose text-[0.9375rem] leading-relaxed text-[var(--color-ink-muted)]">
                      {service.overviewSummary}
                    </p>
                  </div>

                  <div className="relative z-10 mt-7 border-t border-[rgba(140,89,70,0.12)] pt-5">
                    <div className="flex items-center justify-between gap-3">
                      <a
                        href="/servicios"
                        className="group/link inline-flex min-h-11 items-center gap-2 rounded-xl py-1.5 text-sm font-semibold text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-hover)]"
                      >
                        <span>Consultar precios</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1"
                          aria-hidden="true"
                        />
                      </a>

                      <div className="flex items-center gap-2">
                        <a
                          href={siteConfig.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ver ${siteConfig.instagramHandle} en Instagram`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(142,82,103,0.24)] bg-[rgba(214,166,181,0.24)] text-[var(--color-whatsapp)] transition-all duration-200 hover:border-[var(--color-whatsapp)] hover:bg-[var(--color-whatsapp)] hover:text-[#FDF9F4]"
                        >
                          <InstagramIcon className="h-4 w-4" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleConsult(service)}
                          disabled={isBusy}
                          aria-busy={isBusy}
                          aria-label={`Consultar ${service.title} por WhatsApp`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(142,82,103,0.24)] bg-[rgba(214,166,181,0.24)] text-[var(--color-whatsapp)] transition-all duration-200 hover:border-[var(--color-whatsapp)] hover:bg-[var(--color-whatsapp)] hover:text-[#FDF9F4] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isBusy ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <WhatsAppIcon className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isSaved && (
                      <p
                        role="status"
                        aria-live="polite"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-whatsapp)]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{servicesPageCopy.savedToAccountNotice}</span>
                      </p>
                    )}
                  </div>
                </InteractiveTiltedCard>
              </motion.article>
            );
          })}
        </motion.div>
      </div>

      {/* Botón pill limpio debajo del Bento Grid */}
      <div className="mt-12 flex justify-center md:mt-14">
        <a
          href={servicesOverviewCopy.footerLinkHref}
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-[rgba(140,89,70,0.34)] bg-[rgba(253,249,244,0.88)] px-6 py-3 text-sm font-semibold text-[var(--color-ink-strong)] shadow-[0_8px_24px_-12px_rgba(44,30,26,0.14)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-brand)] hover:bg-[var(--color-surface-elevated)]"
        >
          <span>{servicesOverviewCopy.footerLinkLabel}</span>
        </a>
      </div>
    </MotionConfig>
  );
}
