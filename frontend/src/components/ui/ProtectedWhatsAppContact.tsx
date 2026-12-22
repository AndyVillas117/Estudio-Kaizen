import { useState } from 'react';
import { Check, Copy, Eye, MessageCircle } from 'lucide-react';
import { siteConfig } from '../../data/content';
import {
  consultViaWhatsApp,
  getFormattedWhatsAppNumber,
  isWhatsAppNumberConfigured,
} from '../../lib/whatsapp';

interface ProtectedWhatsAppContactProps {
  readonly variant: 'footer' | 'card';
  readonly label?: string;
  readonly metaPrefix?: string;
}

/**
 * Protege el número oficial de WhatsApp evitando renderizarlo en el HTML inicial.
 * El número solo se muestra tras una acción explícita (clic) del usuario.
 */
export default function ProtectedWhatsAppContact({
  variant,
  label = siteConfig.footer.whatsappLabel,
  metaPrefix = 'Atención personalizada',
}: ProtectedWhatsAppContactProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const formattedNumber = revealed ? getFormattedWhatsAppNumber() : '';
  const configured = isWhatsAppNumberConfigured();

  async function handleOpenWhatsApp() {
    await consultViaWhatsApp({
      serviceSlug: 'contacto-directo',
      serviceName: 'Consulta directa por WhatsApp',
      source: 'catalog',
      message: siteConfig.defaultWhatsAppMessage,
    });
  }

  async function handleCopy() {
    if (!formattedNumber || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(formattedNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  if (variant === 'card') {
    return (
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--color-ink-muted)]">
        <span>{metaPrefix}</span>
        <span aria-hidden="true">·</span>
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--color-brand)] underline decoration-[rgba(140,89,70,0.4)] underline-offset-4 transition-colors hover:bg-[rgba(140,89,70,0.08)] hover:text-[var(--color-brand-hover)]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ver número de contacto</span>
          </button>
        ) : (
          <span className="inline-flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="tabular-price font-semibold text-[var(--color-ink-strong)] underline decoration-[rgba(140,89,70,0.45)] underline-offset-4 transition-colors hover:text-[var(--color-brand-hover)]"
            >
              {formattedNumber || 'WhatsApp oficial'}
            </button>
            {formattedNumber && (
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copiar número de WhatsApp"
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[rgba(140,89,70,0.28)] bg-[var(--color-surface)] px-2 text-[11px] font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-brand)] hover:bg-[var(--color-surface-subtle)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--color-whatsapp)]" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            )}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="group inline-flex min-h-10 items-center gap-2 text-left text-sm font-semibold text-[var(--color-whatsapp)] transition-colors hover:text-[var(--color-whatsapp-hover)]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <span>{label}</span>
          <span className="text-xs font-medium text-[var(--color-ink-muted)] underline decoration-[rgba(140,89,70,0.35)] underline-offset-4 group-hover:text-[var(--color-brand-hover)]">
            (ver número)
          </span>
        </button>
      ) : (
        <div className="flex flex-col items-start gap-2 rounded-2xl border border-[rgba(140,89,70,0.22)] bg-[rgba(253,249,244,0.78)] p-3 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="group inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--color-ink-strong)] transition-colors hover:text-[var(--color-whatsapp-hover)]"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0 text-[var(--color-whatsapp)]"
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span className="tabular-price">
                {configured && formattedNumber ? formattedNumber : 'Abrir chat en WhatsApp'}
              </span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="inline-flex min-h-8 items-center rounded-lg bg-[var(--color-whatsapp)] px-3 py-1 text-xs font-semibold text-[#FDF9F4] transition-colors hover:bg-[var(--color-whatsapp-hover)]"
            >
              Escribir por WhatsApp
            </button>
            {formattedNumber && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[rgba(140,89,70,0.28)] bg-[var(--color-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-brand)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--color-whatsapp)]" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
