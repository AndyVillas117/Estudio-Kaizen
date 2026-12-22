import { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  BookOpenCheck,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Film,
  Loader2,
  Presentation,
  Table2,
  X,
} from 'lucide-react';
import {
  brandAssets,
  servicesCatalog,
  servicesPageCopy,
  thesisPricingSheets,
  type CareerPricingSheet,
  type ServiceCategory,
  type ServiceFilterId,
  type ServiceItem,
  type ThesisCareerId,
} from '../../data/content';
import {
  createConsultation,
  getCurrentUser,
  type PublicUser,
} from '../../lib/api';
import { consultViaWhatsApp } from '../../lib/whatsapp';
import { KaizenStarIcon, WhatsAppIcon } from '../ui/BrandIcons';

function getServiceIcon(slug: string) {
  switch (slug) {
    case 'tesis':
      return <BookOpenCheck className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />;
    case 'informes-pasantias':
      return <BriefcaseBusiness className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />;
    case 'ofimatica-excel':
      return <Table2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />;
    case 'diapositivas-creativas':
      return <Presentation className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />;
    case 'edicion-videos':
      return <Film className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <BookOpenCheck className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />;
  }
}

function getBadgeStyle(service: ServiceItem): string {
  const styles: Record<ServiceCategory, string> = {
    tesis: 'bg-[var(--color-sand)] text-[var(--color-ink)]',
    pasantias: 'bg-[var(--color-sand)] text-[var(--color-ink)]',
    ofimatica:
      service.slug === 'diapositivas-creativas'
        ? 'bg-[var(--color-mauve)] text-[var(--color-ink-strong)]'
        : 'bg-[var(--color-terracotta-soft)] text-[var(--color-ink-strong)]',
    audiovisual: 'bg-[var(--color-terracotta-soft)] text-[var(--color-ink-strong)]',
  };
  return styles[service.category];
}

interface PendingConsultAction {
  readonly actionKey: string;
  readonly serviceSlug: string;
  readonly serviceName: string;
  readonly message: string;
  readonly careerContext?: string;
  readonly notes?: string;
}

export default function ServicesExplorer() {
  const [activeFilter, setActiveFilter] = useState<ServiceFilterId>('all');
  const [selectedThesisCareer, setSelectedThesisCareer] = useState<ThesisCareerId>('derecho');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingConsultAction | null>(null);
  const [modalBusy, setModalBusy] = useState<'whatsapp' | 'save' | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((fetched) => {
        if (active) setCurrentUser(fetched);
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      });

    const handleAuthChanged = (event: Event) => {
      const custom = event as CustomEvent<{ user: PublicUser | null }>;
      if (custom.detail !== undefined) {
        setCurrentUser(custom.detail.user);
      }
    };
    window.addEventListener('kaizen:auth-changed', handleAuthChanged);
    return () => {
      active = false;
      window.removeEventListener('kaizen:auth-changed', handleAuthChanged);
    };
  }, []);

  const visibleServices =
    activeFilter === 'all'
      ? servicesCatalog
      : servicesCatalog.filter((service) => service.category === activeFilter);

  const activeThesisSheet: CareerPricingSheet =
    thesisPricingSheets.find((sheet) => sheet.id === selectedThesisCareer) ??
    thesisPricingSheets[0];

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const total = servicesPageCopy.filters.length;
    let nextIndex = index;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % total;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = total - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextFilter = servicesPageCopy.filters[nextIndex];
    if (nextFilter) {
      setActiveFilter(nextFilter.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  async function executeWhatsAppConsult(options: PendingConsultAction) {
    if (busyKey) return;
    setBusyKey(options.actionKey);

    const result = await consultViaWhatsApp({
      serviceSlug: options.serviceSlug,
      serviceName: options.serviceName,
      careerContext: options.careerContext,
      notes: options.notes,
      source: 'catalog',
      message: options.message,
    });

    setBusyKey(null);
    if (result.savedConsultation) {
      setSavedKey(options.actionKey);
      window.setTimeout(() => {
        setSavedKey((current) => (current === options.actionKey ? null : current));
      }, 3600);
    }
  }

  async function handleConsult(options: PendingConsultAction) {
    if (busyKey) return;
    if (currentUser) {
      setPendingAction(options);
      return;
    }
    await executeWhatsAppConsult(options);
  }

  async function handleModalContactNow() {
    if (!pendingAction || modalBusy) return;
    const action = pendingAction;
    setModalBusy('whatsapp');
    await executeWhatsAppConsult(action);
    setModalBusy(null);
    setPendingAction(null);
  }

  async function handleModalSaveOnly() {
    if (!pendingAction || modalBusy) return;
    const action = pendingAction;
    setModalBusy('save');
    try {
      const created = await createConsultation({
        serviceSlug: action.serviceSlug,
        serviceName: action.serviceName,
        careerContext: action.careerContext?.trim() || undefined,
        notes: action.notes?.trim() || undefined,
        source: 'catalog',
      });
      window.dispatchEvent(
        new CustomEvent('kaizen:consultation-saved', {
          detail: { consultation: created },
        })
      );
      setSavedKey(action.actionKey);
      setToastMessage(`"${action.serviceName}" guardado en tus solicitudes.`);
      window.setTimeout(() => {
        setToastMessage('');
      }, 5000);
      window.setTimeout(() => {
        setSavedKey((current) => (current === action.actionKey ? null : current));
      }, 3600);
    } catch {
      setToastMessage('No pudimos guardar la solicitud. Intenta de nuevo.');
    } finally {
      setModalBusy(null);
      setPendingAction(null);
    }
  }

  function renderPricingSheet(service: ServiceItem, sheet: CareerPricingSheet) {
    return (
      <div className="mt-5 rounded-[20px] border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-brand)]/20 pb-3">
          <div>
            <h3 className="text-base font-semibold text-[var(--color-ink-strong)]">
              {servicesPageCopy.chapterSheetHeading}
            </h3>
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">
              {sheet.heading}
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-[var(--color-sand)] px-3 py-1 text-xs font-bold text-[var(--color-ink)]">
            {sheet.shortLabel}
          </span>
        </div>

        <ul className="mt-3.5 space-y-2.5">
          {sheet.items.map((item) => {
            const chapterKey = `${service.slug}-${sheet.id}-${item.chapter}`;
            const chapterMessage =
              service.slug === 'tesis'
                ? `Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero consultar por ${service.title} — Carrera: ${sheet.shortLabel}, etapa: ${item.chapter} (tarifa referencial ${item.priceUsd}).`
                : `Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero consultar por ${service.title} — etapa: ${item.chapter} (tarifa referencial ${item.priceUsd}).`;

            return (
              <li
                key={chapterKey}
                className="flex flex-col gap-2 rounded-xl border border-[var(--color-brand)]/20 bg-[var(--color-surface)]/55 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <KaizenStarIcon className="h-5 w-5 shrink-0" />
                  <span className="inline-flex items-center rounded-full bg-[var(--color-sand)] px-3 py-1 text-xs font-semibold text-[var(--color-ink)] sm:text-sm">
                    {item.chapter}
                  </span>
                  {item.note && (
                    <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                      ({item.note})
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="tabular-price text-base font-bold text-[var(--color-ink)] sm:text-lg">
                    {item.priceUsd}
                  </span>

                  <button
                    type="button"
                    disabled={busyKey === chapterKey}
                    aria-busy={busyKey === chapterKey}
                    onClick={() =>
                      handleConsult({
                        actionKey: chapterKey,
                        serviceSlug: service.slug,
                        serviceName: service.title,
                        careerContext:
                          service.slug === 'tesis' ? sheet.shortLabel : 'Pasantías',
                        notes: `${item.chapter} (${item.priceUsd})`,
                        message: chapterMessage,
                      })
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {servicesPageCopy.chapterConsultLabel}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <div>
      {/* Barra de filtros accesible (role="tablist") */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label={servicesPageCopy.filterAriaLabel}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
        >
          {servicesPageCopy.filters.map((filter, idx) => {
            const selected = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                role="tab"
                type="button"
                id={`tab-filter-${filter.id}`}
                aria-selected={selected}
                aria-controls="services-catalog-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveFilter(filter.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full border-[1.5px] px-4 py-2 text-sm transition-colors duration-150 ${
                  selected
                    ? 'border-[var(--color-brand)] bg-[var(--color-brand)] font-semibold text-[var(--color-ink-on-brand)]'
                    : 'border-[var(--color-brand)]/50 bg-[var(--color-surface-elevated)] font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <p
          aria-live="polite"
          className="text-xs font-semibold text-[var(--color-ink-muted)] sm:text-sm"
        >
          Mostrando {visibleServices.length}{' '}
          {visibleServices.length === 1 ? 'servicio' : 'servicios'}
        </p>
      </div>

      {/* Panel de tarjetas detalladas */}
      <div
        id="services-catalog-panel"
        role="tabpanel"
        aria-labelledby={`tab-filter-${activeFilter}`}
      >
        {visibleServices.length === 0 ? (
          <div className="flex flex-col items-center rounded-[24px] border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] p-8 text-center shadow-[var(--shadow-card)]">
            <div className="flex h-20 w-20 aspect-square items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[var(--color-brand)]/35 bg-[#FDF9F4]">
              <img
                src={brandAssets.huhuAvatar.src}
                alt={brandAssets.huhuAvatar.alt}
                width="80"
                height="80"
                loading="lazy"
                decoding="async"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <p className="mt-4 max-w-md text-base font-medium text-[var(--color-ink)]">
              {servicesPageCopy.emptyFilterMessage}
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-brand)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink-on-brand)] hover:bg-[var(--color-brand-hover)]"
            >
              {servicesPageCopy.resetFilterLabel}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:gap-8">
            {visibleServices.map((service) => {
              const cardActionKey = `service-${service.slug}`;
              const isTesis = service.slug === 'tesis';
              const isPasantias =
                service.slug === 'informes-pasantias' &&
                service.pricingSheets &&
                service.pricingSheets.length > 0;

              const currentServiceMessage = isTesis
                ? `Hola, equipo de Estudio Kaizen. Vengo desde su web y quiero consultar por el servicio de Corrección y realización de tesis (carrera seleccionada: ${activeThesisSheet.shortLabel}).`
                : service.whatsappTemplate;

              return (
                <article
                  key={service.slug}
                  id={`servicio-${service.slug}`}
                  className="relative overflow-hidden rounded-[28px] border border-[rgba(140,89,70,0.2)] bg-gradient-to-br from-[rgba(253,249,244,0.96)] via-[rgba(253,249,244,0.88)] to-[rgba(242,230,216,0.78)] p-6 shadow-[0_18px_42px_-20px_rgba(44,30,26,0.16)] sm:p-8"
                >
                  <div className="relative z-10 flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:gap-8">
                    {/* Columna informativa del servicio */}
                    <div
                      className={
                        isTesis || isPasantias ? 'lg:col-span-6' : 'lg:col-span-7'
                      }
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(140,89,70,0.18)] bg-[rgba(217,175,160,0.24)] text-[var(--color-brand)]">
                          {getServiceIcon(service.slug)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getBadgeStyle(
                            service
                          )}`}
                        >
                          {service.badge}
                        </span>
                      </div>

                      <h2 className="mt-4 text-[clamp(1.5rem,1.25rem+1.1vw,2rem)] font-semibold leading-[1.2] text-[var(--color-ink-strong)]">
                        {service.title}
                      </h2>

                      <p className="mt-3 max-w-prose text-base leading-relaxed text-[var(--color-ink)]">
                        {service.shortDescription}
                      </p>

                      <div className="mt-5">
                        <h3 className="text-sm font-semibold text-[var(--color-ink-strong)]">
                          {servicesPageCopy.deliverablesHeading}
                        </h3>
                        <ul className="mt-2.5 space-y-2">
                          {service.deliverables.map((deliverable) => (
                            <li
                              key={deliverable}
                              className="flex items-start gap-2.5 text-[0.9375rem] leading-relaxed text-[var(--color-ink)]"
                            >
                              <Check
                                className="mt-1 h-4 w-4 shrink-0 text-[var(--color-whatsapp)]"
                                strokeWidth={2.25}
                                aria-hidden="true"
                              />
                              <span>{deliverable}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {service.extraCareerNote && (
                        <p className="mt-4 rounded-xl border border-[var(--color-brand)]/25 bg-[var(--color-surface)]/75 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[var(--color-ink)] sm:text-sm">
                          {service.extraCareerNote}
                        </p>
                      )}
                    </div>

                    {/* Columna de tarifas por capítulo o cotización directa + CTA WhatsApp */}
                    <div
                      className={`flex flex-col justify-between ${
                        isTesis || isPasantias ? 'lg:col-span-6' : 'lg:col-span-5'
                      }`}
                    >
                      <div>
                        {/* Selector de carrera exclusivo para Tesis */}
                        {isTesis && (
                          <div>
                            <p
                              id="thesis-career-label"
                              className="mb-2 text-xs font-semibold text-[var(--color-ink-muted)] sm:text-sm"
                            >
                              {servicesPageCopy.thesisCareerSelectorLabel}
                            </p>
                            <div
                              role="group"
                              aria-labelledby="thesis-career-label"
                              className="grid grid-cols-3 gap-2"
                            >
                              {thesisPricingSheets.map((sheet) => {
                                const active = selectedThesisCareer === sheet.id;
                                return (
                                  <button
                                    key={sheet.id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() =>
                                      setSelectedThesisCareer(sheet.id as ThesisCareerId)
                                    }
                                    className={`inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                                      active
                                        ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-ink-on-brand)]'
                                        : 'border-[var(--color-brand)]/55 bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                                    }`}
                                  >
                                    {sheet.shortLabel}
                                  </button>
                                );
                              })}
                            </div>

                            {renderPricingSheet(service, activeThesisSheet)}
                          </div>
                        )}

                        {/* Pliego de tarifas para Informes de Pasantías */}
                        {isPasantias &&
                          service.pricingSheets &&
                          renderPricingSheet(service, service.pricingSheets[0])}

                        {/* Nota de tarifa personalizada para Excel, Diapositivas y Video */}
                        {service.customRateNote && (
                          <div className="rounded-[20px] border border-[rgba(140,89,70,0.22)] bg-[var(--color-surface)]/75 p-5">
                            <p className="text-[0.9375rem] font-medium leading-relaxed text-[var(--color-ink)]">
                              {service.customRateNote}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Botón principal Consultar por WhatsApp en verde bosque editorial (#1F5E3B + #FDF9F4) */}
                      <div className="mt-6">
                        <button
                          type="button"
                          disabled={busyKey === cardActionKey}
                          aria-busy={busyKey === cardActionKey}
                          onClick={() =>
                            handleConsult({
                              actionKey: cardActionKey,
                              serviceSlug: service.slug,
                              serviceName: service.title,
                              careerContext: isTesis
                                ? activeThesisSheet.shortLabel
                                : undefined,
                              message: currentServiceMessage,
                            })
                          }
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--color-whatsapp)] px-6 py-3 text-base font-semibold text-[var(--color-ink-on-brand)] transition-colors duration-150 hover:bg-[var(--color-whatsapp-hover)] disabled:cursor-not-allowed disabled:opacity-55"
                        >
                          {busyKey === cardActionKey ? (
                            <>
                              <Loader2
                                className="h-5 w-5 shrink-0 animate-spin"
                                aria-hidden="true"
                              />
                              <span>{servicesPageCopy.processingLabel}</span>
                            </>
                          ) : (
                            <>
                              <WhatsAppIcon className="h-5 w-5 shrink-0" />
                              <span>{service.ctaLabel}</span>
                            </>
                          )}
                        </button>

                        {savedKey === cardActionKey && (
                          <p
                            role="status"
                            aria-live="polite"
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-whatsapp)]"
                          >
                            <CheckCircle2
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{servicesPageCopy.savedToAccountNotice}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Aviso flotante cuando se guarda una solicitud */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-[var(--color-whatsapp)] bg-[var(--color-surface-elevated)] px-4 py-3 text-sm font-semibold text-[var(--color-ink-strong)] shadow-[var(--shadow-floating)]"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[var(--color-whatsapp)]" aria-hidden="true" />
          <span>{toastMessage}</span>
          <a
            href="/mi-cuenta"
            className="rounded-lg bg-[var(--color-brand)] px-3 py-1 text-xs font-semibold text-[#FDF9F4] hover:bg-[var(--color-brand-hover)]"
          >
            Ver solicitudes
          </a>
        </div>
      )}

      {/* Modal de decisión para usuarios autenticados (Contactar ahora o Guardar en solicitudes) */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            onClick={() => !modalBusy && setPendingAction(null)}
            className="fixed inset-0 bg-[var(--color-ink-strong)]/50 backdrop-blur-xs"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="consult-choice-title"
            className="relative z-10 w-full max-w-md rounded-[24px] border-[1.5px] border-[var(--color-brand)]/45 bg-[var(--color-surface-elevated)] p-6 shadow-[var(--shadow-floating)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="consult-choice-title"
                  className="font-display text-lg font-semibold text-[var(--color-ink-strong)]"
                >
                  ¿Qué deseas hacer con este servicio?
                </h3>
                <p className="mt-1 text-sm font-medium text-[var(--color-brand)]">
                  {pendingAction.serviceName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !modalBusy && setPendingAction(null)}
                aria-label="Cerrar ventana"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-ink-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-ink-strong)]"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Puedes escribirnos ahora mismo por WhatsApp o guardarlo en tu lista de solicitudes
              para juntar varios servicios y enviarlos en un solo mensaje desde tu cuenta.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={modalBusy !== null}
                onClick={handleModalContactNow}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-whatsapp)] px-4 py-2.5 text-sm font-semibold text-[#FDF9F4] transition-colors hover:bg-[var(--color-whatsapp-hover)] disabled:opacity-55"
              >
                {modalBusy === 'whatsapp' ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <WhatsAppIcon className="h-4.5 w-4.5" />
                )}
                <span>Contactar por WhatsApp ahora</span>
              </button>

              <button
                type="button"
                disabled={modalBusy !== null}
                onClick={handleModalSaveOnly}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)] disabled:opacity-55"
              >
                {modalBusy === 'save' ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <BookmarkPlus className="h-4.5 w-4.5 text-[var(--color-brand)]" aria-hidden="true" />
                )}
                <span>Guardar en mis solicitudes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
