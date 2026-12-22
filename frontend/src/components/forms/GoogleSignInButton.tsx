import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { authCopy } from '../../data/content';
import {
  ApiClientError,
  broadcastAuthChanged,
  googleAuthStudent,
} from '../../lib/api';
import { GoogleColorIcon } from '../ui/BrandIcons';

interface GoogleCredentialResponse {
  readonly credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: 'popup' | 'redirect';
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with';
      shape?: 'rectangular' | 'pill';
      width?: number;
      locale?: string;
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

interface GoogleSignInButtonProps {
  readonly mode: 'login' | 'register';
}

export default function GoogleSignInButton({ mode }: GoogleSignInButtonProps) {
  const rawClientId = import.meta.env.PUBLIC_GOOGLE_CLIENT_ID;
  const clientId = typeof rawClientId === 'string' ? rawClientId.trim() : '';
  const isConfigured = clientId.length > 0;

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [sdkReady, setSdkReady] = useState<boolean>(false);
  const gsiContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isConfigured) return;

    let cancelled = false;

    async function handleCredential(response: GoogleCredentialResponse) {
      if (!response.credential) {
        setStatus('error');
        setErrorMessage(authCopy.google.errorFallback);
        return;
      }

      setStatus('loading');
      setErrorMessage('');
      try {
        const user = await googleAuthStudent(response.credential);
        if (cancelled) return;
        broadcastAuthChanged(user);
        setStatus('success');
        window.setTimeout(() => {
          window.location.assign('/mi-cuenta');
        }, 450);
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        if (err instanceof ApiClientError) {
          setErrorMessage(
            err.status === 503
              ? authCopy.google.unconfiguredNotice
              : err.message || authCopy.google.errorFallback
          );
        } else {
          setErrorMessage(authCopy.google.errorFallback);
        }
      }
    }

    function initGoogleButton() {
      if (cancelled || !window.google?.accounts?.id || !gsiContainerRef.current) {
        return;
      }
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredential,
        ux_mode: 'popup',
      });
      gsiContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(gsiContainerRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: mode === 'register' ? 'signup_with' : 'continue_with',
        shape: 'rectangular',
        width: 360,
        locale: 'es',
      });
      setSdkReady(true);
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    if (window.google?.accounts?.id) {
      initGoogleButton();
    } else if (existingScript) {
      existingScript.addEventListener('load', initGoogleButton);
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', initGoogleButton);
      };
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogleButton;
      script.onerror = () => {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(authCopy.google.errorFallback);
        }
      };
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
    };
  }, [clientId, isConfigured, mode]);

  const idleLabel =
    mode === 'register' ? authCopy.google.registerIdle : authCopy.google.loginIdle;

  if (!isConfigured) {
    return (
      <div className="space-y-2.5">
        <button
          type="button"
          disabled
          aria-describedby="google-oauth-pending-note"
          className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-[var(--color-brand)]/60 bg-[var(--color-surface-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--color-ink-strong)] opacity-65"
        >
          <GoogleColorIcon className="h-[18px] w-[18px] shrink-0" />
          <span>{idleLabel}</span>
        </button>

        <div
          id="google-oauth-pending-note"
          role="status"
          className="flex items-start gap-2 rounded-xl border border-[var(--color-warning)]/35 bg-[var(--color-warning-bg)] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[var(--color-warning)]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {authCopy.google.unconfiguredNotice} (Variable{' '}
            <code className="font-mono text-[11px] font-semibold">
              PUBLIC_GOOGLE_CLIENT_ID
            </code>
            ).
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex min-h-11 w-full flex-col items-center justify-center">
        {!sdkReady && status !== 'error' && (
          <button
            type="button"
            disabled
            aria-busy="true"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--color-ink-strong)] opacity-75"
          >
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{idleLabel}</span>
          </button>
        )}
        <div
          ref={gsiContainerRef}
          className={sdkReady ? 'flex w-full justify-center' : 'sr-only'}
        />
      </div>

      {status === 'loading' && (
        <p
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-ink)]"
        >
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{authCopy.google.processing}</span>
        </p>
      )}

      {status === 'success' && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-xl border border-[var(--color-whatsapp)] bg-[var(--color-success-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-whatsapp-hover)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{authCopy.google.success}</span>
        </div>
      )}

      {status === 'error' && errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[var(--color-danger)] bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
