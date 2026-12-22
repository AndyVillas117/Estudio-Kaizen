import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { servicesPageCopy } from '../../data/content';
import { consultViaWhatsApp } from '../../lib/whatsapp';
import { WhatsAppIcon } from './BrandIcons';

type ButtonVariant = 'whatsapp' | 'primary' | 'secondary' | 'glass-dark';

interface WhatsAppConsultButtonProps {
  readonly serviceSlug: string;
  readonly serviceName: string;
  readonly message: string;
  readonly label: string;
  readonly careerContext?: string;
  readonly urgency?: string;
  readonly notes?: string;
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly size?: 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  whatsapp:
    'bg-[var(--color-whatsapp)] text-[var(--color-ink-on-brand)] hover:bg-[var(--color-whatsapp-hover)] border-[1.5px] border-transparent rounded-xl',
  primary:
    'bg-[var(--color-brand)] text-[var(--color-ink-on-brand)] hover:bg-[var(--color-brand-hover)] border-[1.5px] border-transparent rounded-xl',
  secondary:
    'bg-[var(--color-surface-elevated)] text-[var(--color-ink)] border-[1.5px] border-[var(--color-brand)] hover:bg-[var(--color-surface-subtle)] hover:border-[var(--color-brand-hover)] rounded-xl',
  'glass-dark':
    'bg-[rgba(253,249,244,0.68)] text-[var(--color-ink-strong)] border border-[rgba(44,30,26,0.18)] hover:bg-[rgba(253,249,244,0.92)] hover:border-[var(--color-brand)] backdrop-blur-md rounded-full',
};

export default function WhatsAppConsultButton({
  serviceSlug,
  serviceName,
  message,
  label,
  careerContext,
  urgency,
  notes,
  variant = 'whatsapp',
  fullWidth = false,
  size = 'md',
}: WhatsAppConsultButtonProps) {
  const [status, setStatus] = useState<'idle' | 'processing' | 'saved'>('idle');

  async function handleClick() {
    if (status === 'processing') return;
    setStatus('processing');

    const result = await consultViaWhatsApp({
      serviceSlug,
      serviceName,
      careerContext,
      urgency,
      notes,
      source: 'catalog',
      message,
    });

    if (result.savedConsultation) {
      setStatus('saved');
      window.setTimeout(() => setStatus('idle'), 3600);
    } else {
      setStatus('idle');
    }
  }

  const sizeClass =
    size === 'lg' ? 'min-h-12 px-6 py-3 text-base' : 'min-h-11 px-5 py-2.5 text-[0.9375rem]';

  return (
    <div className={fullWidth ? 'w-full' : 'inline-flex flex-col items-start'}>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === 'processing'}
        aria-busy={status === 'processing'}
        className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${sizeClass} ${
          VARIANT_CLASSES[variant]
        } ${fullWidth ? 'w-full' : ''}`}
      >
        {status === 'processing' ? (
          <>
            <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
            <span>{servicesPageCopy.processingLabel}</span>
          </>
        ) : (
          <>
            <WhatsAppIcon className="h-5 w-5 shrink-0" />
            <span>{label}</span>
          </>
        )}
      </button>

      {status === 'saved' && (
        <p
          role="status"
          aria-live="polite"
          className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-whatsapp)]"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{servicesPageCopy.savedToAccountNotice}</span>
        </p>
      )}
    </div>
  );
}
