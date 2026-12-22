import {
  ApiClientError,
  createConsultation,
  type ConsultationItem,
  type ConsultationSource,
} from './api';

export interface ConsultViaWhatsAppParams {
  readonly serviceSlug: string;
  readonly serviceName: string;
  readonly careerContext?: string;
  readonly urgency?: string;
  readonly notes?: string;
  readonly source: ConsultationSource;
  readonly message: string;
}

export interface ConsultViaWhatsAppResult {
  readonly whatsappUrl: string;
  readonly openedWindow: boolean;
  readonly savedConsultation: ConsultationItem | null;
}

/**
 * Lee `PUBLIC_WHATSAPP_NUMBER` desde variables de entorno y conserva solo dígitos.
 * Si aún no se ha configurado en `.env`, retorna cadena vacía para usar el fallback limpio `https://wa.me/?text=...`.
 */
export function getCleanWhatsAppNumber(): string {
  const raw = import.meta.env.PUBLIC_WHATSAPP_NUMBER;
  if (typeof raw !== 'string') {
    return '';
  }
  return raw.replace(/\D+/g, '');
}

export function getFormattedWhatsAppNumber(): string {
  const raw = import.meta.env.PUBLIC_WHATSAPP_NUMBER;
  if (typeof raw !== 'string') {
    return '';
  }
  return raw.trim();
}

export function isWhatsAppNumberConfigured(): boolean {
  return getCleanWhatsAppNumber().length >= 7;
}

/**
 * Construye la URL oficial `wa.me` con el mensaje codificado.
 * Si `PUBLIC_WHATSAPP_NUMBER` está vacío (modo placeholder local), genera `https://wa.me/?text=...`
 * para que igualmente abra WhatsApp con el mensaje prellenado listo para enviar.
 */
export function buildWhatsAppUrl(message: string): string {
  const cleanDigits = getCleanWhatsAppNumber();
  const encodedText = encodeURIComponent(message.trim());
  if (cleanDigits.length > 0) {
    return `https://wa.me/${cleanDigits}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

/**
 * Abre inmediatamente la consulta en WhatsApp en una nueva pestaña (`noopener,noreferrer`)
 * dentro del gesto de clic del usuario para evitar bloqueadores de popups, y en segundo plano
 * intenta registrar la consulta en `POST /consultations`.
 * - Si el estudiante tiene sesión activa (`201`), la consulta queda guardada en su historial.
 * - Si devuelve `401` (sin sesión) o el backend no está disponible, falla silenciosamente sin interrumpir WhatsApp.
 */
export async function consultViaWhatsApp(
  params: ConsultViaWhatsAppParams
): Promise<ConsultViaWhatsAppResult> {
  const whatsappUrl = buildWhatsAppUrl(params.message);
  let openedWindow = false;

  if (typeof window !== 'undefined') {
    const win = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    openedWindow = win !== null;
  }

  let savedConsultation: ConsultationItem | null = null;
  try {
    savedConsultation = await createConsultation({
      serviceSlug: params.serviceSlug,
      serviceName: params.serviceName,
      careerContext: params.careerContext?.trim() || undefined,
      urgency: params.urgency?.trim() || undefined,
      notes: params.notes?.trim() || undefined,
      source: params.source,
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent<{ consultation: ConsultationItem }>('kaizen:consultation-saved', {
          detail: { consultation: savedConsultation },
        })
      );
    }
  } catch (err) {
    // 401 (usuario visitante sin sesión) o error de red con backend apagado no bloquean WhatsApp
    if (!(err instanceof ApiClientError)) {
      savedConsultation = null;
    }
  }

  return {
    whatsappUrl,
    openedWindow,
    savedConsultation,
  };
}
