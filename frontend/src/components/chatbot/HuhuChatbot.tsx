import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  brandAssets,
  chatbotFlow,
  formatHuhuWhatsAppMessage,
  type ChatbotServiceOption,
} from '../../data/content';
import { getCurrentUser, type PublicUser } from '../../lib/api';
import {
  buildWhatsAppUrl,
  consultViaWhatsApp,
  isWhatsAppNumberConfigured,
} from '../../lib/whatsapp';
import { WhatsAppIcon } from '../ui/BrandIcons';

type ChatStep = 1 | 2 | 3 | 4;

export default function HuhuChatbot() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [step, setStep] = useState<ChatStep>(1);
  const [user, setUser] = useState<PublicUser | null>(null);

  const [selectedService, setSelectedService] = useState<ChatbotServiceOption | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<string>('');
  const [isOtherCareerMode, setIsOtherCareerMode] = useState<boolean>(false);
  const [customCareerInput, setCustomCareerInput] = useState<string>('');
  const [careerError, setCareerError] = useState<string>('');

  const [selectedUrgency, setSelectedUrgency] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [notesError, setNotesError] = useState<string>('');

  const [submitStatus, setSubmitStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string>('');
  const [savedInHistory, setSavedInHistory] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let mounted = true;
    getCurrentUser()
      .then((fetched) => {
        if (mounted && fetched) {
          setUser(fetched);
        }
      })
      .catch(() => {
        // Sin sesión activa
      });

    const handleAuthChanged = (event: Event) => {
      const custom = event as CustomEvent<{ user: PublicUser | null }>;
      if (custom.detail !== undefined) {
        setUser(custom.detail.user);
      }
    };

    const handleExternalOpen = (event: Event) => {
      const custom = event as CustomEvent<{ serviceSlug?: string }>;
      const slug = custom.detail?.serviceSlug;
      if (slug) {
        const match = chatbotFlow.step1.services.find((item) => item.slug === slug);
        if (match) {
          setSelectedService(match);
          setStep(2);
          setSubmitStatus('idle');
        }
      }
      setIsOpen(true);
    };

    window.addEventListener('kaizen:auth-changed', handleAuthChanged);
    window.addEventListener('kaizen:open-huhu', handleExternalOpen);
    return () => {
      mounted = false;
      window.removeEventListener('kaizen:auth-changed', handleAuthChanged);
      window.removeEventListener('kaizen:open-huhu', handleExternalOpen);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function closeDialog() {
    setIsOpen(false);
    window.setTimeout(() => {
      launcherRef.current?.focus();
    }, 20);
  }

  function resetFlow() {
    setStep(1);
    setSelectedService(null);
    setSelectedCareer('');
    setIsOtherCareerMode(false);
    setCustomCareerInput('');
    setCareerError('');
    setSelectedUrgency('');
    setNotes('');
    setNotesError('');
    setSubmitStatus('idle');
    setLastWhatsAppUrl('');
    setSavedInHistory(false);
    setCopiedSummary(false);
  }

  function handleSelectService(service: ChatbotServiceOption) {
    setSelectedService(service);
    setSubmitStatus('idle');
    setStep(2);
  }

  function handleQuickCareer(career: string) {
    setSelectedCareer(career);
    setIsOtherCareerMode(false);
    setCareerError('');
    setStep(3);
  }

  function handleConfirmCustomCareer(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = customCareerInput.trim();
    if (trimmed.length < 2) {
      setCareerError(chatbotFlow.step2.otherInputError);
      return;
    }
    setCareerError('');
    setSelectedCareer(trimmed);
    setStep(3);
  }

  function handleSelectUrgency(urgency: string) {
    setSelectedUrgency(urgency);
    setSubmitStatus('idle');
    setStep(4);
  }

  const previewMessage =
    selectedService && selectedCareer && selectedUrgency
      ? formatHuhuWhatsAppMessage({
          serviceName: selectedService.label,
          careerContext: selectedCareer,
          urgency: selectedUrgency,
          notes,
          studentName: user?.name,
        })
      : '';

  async function handleSubmitToWhatsApp() {
    if (!selectedService || !selectedCareer || !selectedUrgency) return;
    if (notes.length > 280) {
      setNotesError(chatbotFlow.step4.notesField.error);
      return;
    }
    setNotesError('');
    setSubmitStatus('processing');

    const result = await consultViaWhatsApp({
      serviceSlug: selectedService.slug,
      serviceName: selectedService.label,
      careerContext: selectedCareer,
      urgency: selectedUrgency,
      notes: notes.trim() || undefined,
      source: 'chatbot',
      message: previewMessage,
    });

    setLastWhatsAppUrl(result.whatsappUrl || buildWhatsAppUrl(previewMessage));
    setSavedInHistory(result.savedConsultation !== null);
    setSubmitStatus('success');
  }

  async function handleCopySummary() {
    if (!previewMessage) return;
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2600);
    } catch {
      setCopiedSummary(false);
    }
  }

  const savedUserCareer = user?.career?.trim() || '';
  const showSavedCareerShortcut =
    savedUserCareer.length >= 2 &&
    !chatbotFlow.step2.quickCareers.some(
      (item) => item.toLowerCase() === savedUserCareer.toLowerCase()
    );
  const whatsappConfigured = isWhatsAppNumberConfigured();

  return (
    <>
      {/* Botón disparador flotante (>= 56x56px, medallón marfil para Huhu) */}
      <div className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 md:right-6 md:bottom-6">
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={chatbotFlow.launcherAriaLabel}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className="group inline-flex h-14 min-w-14 items-center gap-3 rounded-full border-2 border-[var(--color-surface-elevated)] bg-[var(--color-brand)] p-1.5 text-[var(--color-ink-on-brand)] shadow-[var(--shadow-floating)] transition-all duration-150 hover:bg-[var(--color-brand-hover)] md:pr-5"
        >
          <span className="relative flex h-10 w-10 shrink-0 aspect-square items-center justify-center overflow-hidden rounded-full border border-[var(--color-brand)]/25 bg-[#FDF9F4]">
            <img
              src={brandAssets.huhuAvatar.src}
              alt=""
              width="40"
              height="40"
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-full object-cover"
            />
          </span>
          <span className="hidden text-sm font-semibold tracking-tight md:inline">
            {chatbotFlow.launcherPillText}
          </span>
        </button>
      </div>

      {/* Diálogo modal / Bottom Sheet accesible */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-end md:justify-end md:p-6">
          {/* Backdrop cálido */}
          <div
            aria-hidden="true"
            onClick={closeDialog}
            className="fixed inset-0 bg-[var(--color-ink-strong)]/45 transition-opacity"
          />

          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="huhu-chat-title"
            className="relative z-10 flex max-h-[86dvh] w-full flex-col overflow-hidden rounded-t-[24px] border-t-2 border-[var(--color-brand)] bg-[var(--color-surface-elevated)] pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-floating)] md:mb-16 md:max-h-[620px] md:w-[400px] md:rounded-[24px] md:border-[1.5px]"
          >
            {/* Cabecera del diálogo */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-brand)]/25 bg-[var(--color-surface)] px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-11 w-11 shrink-0 aspect-square items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[var(--color-brand)]/35 bg-[#FDF9F4]">
                  <img
                    src={brandAssets.huhuAvatar.src}
                    alt={brandAssets.huhuAvatar.alt}
                    width="44"
                    height="44"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full rounded-full object-cover"
                  />
                </span>
                <div className="min-w-0">
                  <p
                    id="huhu-chat-title"
                    className="font-display truncate text-base font-semibold text-[var(--color-ink-strong)]"
                  >
                    {chatbotFlow.dialogTitle}
                  </p>
                  <p className="truncate text-xs font-medium text-[var(--color-ink-muted)]">
                    {chatbotFlow.dialogSubtitle} · Paso {step} de 4
                  </p>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDialog}
                aria-label={chatbotFlow.closeAriaLabel}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[var(--color-brand)]/50 bg-[var(--color-surface-elevated)] text-[var(--color-ink-strong)] transition-colors hover:bg-[var(--color-surface-subtle)]"
              >
                <X className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Indicador de progreso por pasos */}
            <div
              aria-hidden="true"
              className="grid grid-cols-4 gap-1.5 bg-[var(--color-surface)]/60 px-4 py-2"
            >
              {[1, 2, 3, 4].map((num) => (
                <span
                  key={num}
                  className={`h-1.5 rounded-full transition-colors ${
                    num <= step ? 'bg-[var(--color-brand)]' : 'bg-[var(--color-sand)]/55'
                  }`}
                />
              ))}
            </div>

            {/* Cuerpo conversacional */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {/* Resumen de respuestas previas en burbujas */}
              {selectedService && step > 1 && (
                <div className="flex justify-end">
                  <span className="inline-block max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--color-brand)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink-on-brand)]">
                    {selectedService.label}
                  </span>
                </div>
              )}
              {selectedCareer && step > 2 && (
                <div className="flex justify-end">
                  <span className="inline-block max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--color-brand)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink-on-brand)]">
                    Carrera: {selectedCareer}
                  </span>
                </div>
              )}
              {selectedUrgency && step > 3 && (
                <div className="flex justify-end">
                  <span className="inline-block max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--color-brand)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink-on-brand)]">
                    {selectedUrgency}
                  </span>
                </div>
              )}

              {/* PASO 1: Servicio */}
              {step === 1 && (
                <div className="space-y-3">
                  <div className="rounded-2xl rounded-tl-sm border border-[var(--color-brand)]/20 bg-[var(--color-surface)] p-3.5 text-sm leading-relaxed text-[var(--color-ink)]">
                    {chatbotFlow.step1.huhuMessage}
                  </div>
                  <div className="space-y-2">
                    {chatbotFlow.step1.services.map((service) => (
                      <button
                        key={service.slug}
                        type="button"
                        onClick={() => handleSelectService(service)}
                        className="flex min-h-11 w-full items-center justify-between rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-left text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
                      >
                        <span>{service.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PASO 2: Carrera / Área */}
              {step === 2 && (
                <div className="space-y-3">
                  <div className="rounded-2xl rounded-tl-sm border border-[var(--color-brand)]/20 bg-[var(--color-surface)] p-3.5 text-sm leading-relaxed text-[var(--color-ink)]">
                    {chatbotFlow.step2.huhuMessage}
                  </div>

                  {!isOtherCareerMode ? (
                    <div className="space-y-2">
                      {showSavedCareerShortcut && (
                        <button
                          type="button"
                          onClick={() => handleQuickCareer(savedUserCareer)}
                          className="flex min-h-11 w-full items-center justify-between rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-sand)]/45 px-3.5 py-2.5 text-left text-sm font-semibold text-[var(--color-ink-strong)] transition-colors hover:bg-[var(--color-sand)]"
                        >
                          <span>
                            {chatbotFlow.step2.savedCareerPrefix} {savedUserCareer}
                          </span>
                        </button>
                      )}

                      {chatbotFlow.step2.quickCareers.map((career) => (
                        <button
                          key={career}
                          type="button"
                          onClick={() => handleQuickCareer(career)}
                          className="flex min-h-11 w-full items-center justify-between rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-left text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
                        >
                          <span>{career}</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => {
                          setIsOtherCareerMode(true);
                          setCareerError('');
                        }}
                        className="flex min-h-11 w-full items-center justify-between rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-left text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
                      >
                        <span>{chatbotFlow.step2.otherOptionLabel}</span>
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleConfirmCustomCareer} className="space-y-3" noValidate>
                      <div>
                        <label
                          htmlFor="huhu-custom-career"
                          className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
                        >
                          {chatbotFlow.step2.otherInputLabel}
                        </label>
                        <input
                          id="huhu-custom-career"
                          type="text"
                          value={customCareerInput}
                          onChange={(e) => {
                            setCustomCareerInput(e.target.value);
                            if (careerError) setCareerError('');
                          }}
                          placeholder={chatbotFlow.step2.otherInputPlaceholder}
                          aria-invalid={careerError.length > 0}
                          aria-describedby={careerError ? 'huhu-career-error' : undefined}
                          className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80 ${
                            careerError
                              ? 'border-[var(--color-danger)] ring-1 ring-[var(--color-danger)]'
                              : 'border-[var(--color-brand)]'
                          }`}
                        />
                        {careerError && (
                          <p
                            id="huhu-career-error"
                            role="alert"
                            className="mt-1.5 text-xs font-semibold text-[var(--color-danger)]"
                          >
                            {careerError}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--color-brand)] px-4 py-2.5 text-sm font-semibold text-[var(--color-ink-on-brand)] transition-colors hover:bg-[var(--color-brand-hover)]"
                      >
                        {chatbotFlow.step2.nextLabel}
                      </button>
                    </form>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (isOtherCareerMode) {
                        setIsOtherCareerMode(false);
                        setCareerError('');
                      } else {
                        setStep(1);
                      }
                    }}
                    className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline"
                  >
                    {chatbotFlow.step2.backLabel}
                  </button>
                </div>
              )}

              {/* PASO 3: Urgencia */}
              {step === 3 && (
                <div className="space-y-3">
                  <div className="rounded-2xl rounded-tl-sm border border-[var(--color-brand)]/20 bg-[var(--color-surface)] p-3.5 text-sm leading-relaxed text-[var(--color-ink)]">
                    {chatbotFlow.step3.huhuMessage}
                  </div>

                  <div className="space-y-2">
                    {chatbotFlow.step3.urgencies.map((urgency) => (
                      <button
                        key={urgency}
                        type="button"
                        onClick={() => handleSelectUrgency(urgency)}
                        className="flex min-h-11 w-full items-center justify-between rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-left text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
                      >
                        <span>{urgency}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline"
                  >
                    {chatbotFlow.step3.backLabel}
                  </button>
                </div>
              )}

              {/* PASO 4: Nota opcional + Vista previa + Envío a WhatsApp */}
              {step === 4 && (
                <div className="space-y-3.5">
                  <div className="rounded-2xl rounded-tl-sm border border-[var(--color-brand)]/20 bg-[var(--color-surface)] p-3.5 text-sm leading-relaxed text-[var(--color-ink)]">
                    {chatbotFlow.step4.huhuMessage}
                  </div>

                  <div>
                    <label
                      htmlFor="huhu-optional-notes"
                      className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
                    >
                      {chatbotFlow.step4.notesField.label}
                    </label>
                    <textarea
                      id="huhu-optional-notes"
                      rows={2}
                      maxLength={280}
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        if (notesError) setNotesError('');
                      }}
                      placeholder={chatbotFlow.step4.notesField.placeholder}
                      aria-invalid={notesError.length > 0}
                      aria-describedby={
                        notesError ? 'huhu-notes-error' : 'huhu-notes-helper'
                      }
                      className="w-full rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80"
                    />
                    <div className="mt-1 flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
                      <span id="huhu-notes-helper">{chatbotFlow.step4.notesField.helper}</span>
                      <span className="tabular-price">{notes.length}/280</span>
                    </div>
                    {notesError && (
                      <p
                        id="huhu-notes-error"
                        role="alert"
                        className="mt-1 text-xs font-semibold text-[var(--color-danger)]"
                      >
                        {notesError}
                      </p>
                    )}
                  </div>

                  {/* Vista previa del mensaje */}
                  <div className="rounded-xl border border-[var(--color-brand)]/30 bg-[var(--color-surface)]/80 p-3">
                    <p className="text-xs font-semibold text-[var(--color-ink-strong)]">
                      {chatbotFlow.step4.previewHeading}
                    </p>
                    <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[var(--color-ink)]">
                      {previewMessage}
                    </pre>
                  </div>

                  {/* Aviso según estado de sesión */}
                  <p className="rounded-xl bg-[var(--color-surface-subtle)]/75 px-3 py-2 text-xs font-medium text-[var(--color-ink)]">
                    {user
                      ? chatbotFlow.step4.authenticatedNotice
                      : chatbotFlow.step4.guestNotice}
                  </p>

                  {/* CTA final WhatsApp */}
                  <button
                    type="button"
                    onClick={handleSubmitToWhatsApp}
                    disabled={submitStatus === 'processing'}
                    aria-busy={submitStatus === 'processing'}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-whatsapp)] px-5 py-3 text-[0.9375rem] font-semibold text-[var(--color-ink-on-brand)] transition-colors hover:bg-[var(--color-whatsapp-hover)] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {submitStatus === 'processing' ? (
                      <>
                        <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
                        <span>{chatbotFlow.step4.submitProcessingLabel}</span>
                      </>
                    ) : (
                      <>
                        <WhatsAppIcon className="h-5 w-5 shrink-0" />
                        <span>{chatbotFlow.step4.submitIdleLabel}</span>
                      </>
                    )}
                  </button>

                  {submitStatus === 'success' && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="space-y-2 rounded-xl border border-[var(--color-whatsapp)] bg-[var(--color-success-bg)] p-3 text-xs text-[var(--color-whatsapp-hover)]"
                    >
                      <div className="flex items-start gap-2 font-semibold">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{chatbotFlow.step4.submitSuccessMessage}</span>
                      </div>

                      {savedInHistory && (
                        <p className="font-medium">
                          Guardado en el historial de tu cuenta de estudiante.
                        </p>
                      )}

                      {!whatsappConfigured && (
                        <p className="rounded-lg border border-[var(--color-warning)]/35 bg-[var(--color-warning-bg)] p-2 font-medium text-[var(--color-warning)]">
                          {chatbotFlow.step4.placeholderNumberWarning}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={lastWhatsAppUrl || buildWhatsAppUrl(previewMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--color-whatsapp)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--color-whatsapp-hover)] hover:bg-[var(--color-surface)]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{chatbotFlow.step4.directLinkLabel}</span>
                        </a>

                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
                        >
                          {copiedSummary ? (
                            <>
                              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{chatbotFlow.step4.copiedSummaryLabel}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{chatbotFlow.step4.copySummaryLabel}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline"
                    >
                      {chatbotFlow.step4.backLabel}
                    </button>
                    <button
                      type="button"
                      onClick={resetFlow}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{chatbotFlow.step4.resetLabel}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
