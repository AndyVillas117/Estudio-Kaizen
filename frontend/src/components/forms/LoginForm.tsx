import { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { authCopy, formFieldsCopy } from '../../data/content';
import {
  ApiClientError,
  broadcastAuthChanged,
  loginStudent,
} from '../../lib/api';

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [bannerError, setBannerError] = useState<string>('');

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = formFieldsCopy.email.error;
    }
    if (password.length < 8) {
      errors.password = formFieldsCopy.password.error;
    }
    return errors;
  }

  async function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formStatus === 'loading') return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setFormStatus('error');
      setBannerError('');
      return;
    }

    setFieldErrors({});
    setBannerError('');
    setFormStatus('loading');

    try {
      const user = await loginStudent({
        email: email.trim().toLowerCase(),
        password,
      });
      broadcastAuthChanged(user);
      setFormStatus('success');
      window.setTimeout(() => {
        window.location.assign('/mi-cuenta');
      }, 450);
    } catch (err) {
      setFormStatus('error');
      if (err instanceof ApiClientError) {
        if (err.isNetworkError) {
          setBannerError(authCopy.login.errorNetwork);
          return;
        }
        if (err.status === 401) {
          setBannerError(authCopy.login.error401);
          return;
        }
        if (err.status === 429) {
          setBannerError(authCopy.login.error429);
          return;
        }
        if (err.details.length > 0) {
          const nextErrors: FieldErrors = {};
          for (const detail of err.details) {
            if (detail.field === 'email') nextErrors.email = detail.message;
            if (detail.field === 'password') nextErrors.password = detail.message;
          }
          setFieldErrors(nextErrors);
        }
        setBannerError(err.message);
      } else {
        setBannerError(authCopy.login.errorNetwork);
      }
    }
  }

  const isBusy = formStatus === 'loading' || formStatus === 'success';

  return (
    <div className="space-y-6">
      {bannerError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3.5 text-sm font-medium text-[var(--color-danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{bannerError}</span>
        </div>
      )}

      {formStatus === 'success' && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-xl border border-[var(--color-whatsapp)] bg-[var(--color-success-bg)] p-3.5 text-sm font-semibold text-[var(--color-whatsapp-hover)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{authCopy.login.submitSuccess}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Correo electrónico */}
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            {formFieldsCopy.email.label}
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isBusy}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder={formFieldsCopy.email.placeholder}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? 'login-email-error' : 'login-email-helper'
            }
            className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80 disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.email
                ? 'border-[var(--color-danger)] ring-1 ring-[var(--color-danger)]'
                : 'border-[var(--color-brand)] hover:border-[var(--color-brand-hover)]'
            }`}
          />
          {fieldErrors.email ? (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.email}</span>
            </p>
          ) : (
            <p id="login-email-helper" className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
              {formFieldsCopy.email.helper}
            </p>
          )}
        </div>

        {/* Contraseña con botón mostrar/ocultar >= 44x44px */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            {formFieldsCopy.password.label}
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              disabled={isBusy}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder={formFieldsCopy.password.placeholder}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'login-password-error' : 'login-password-helper'
              }
              className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] py-2.5 pr-12 pl-3.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80 disabled:cursor-not-allowed disabled:opacity-60 ${
                fieldErrors.password
                  ? 'border-[var(--color-danger)] ring-1 ring-[var(--color-danger)]'
                  : 'border-[var(--color-brand)] hover:border-[var(--color-brand-hover)]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? formFieldsCopy.passwordToggle.hide
                  : formFieldsCopy.passwordToggle.show
              }
              className="absolute top-1/2 right-1 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ink-strong)]"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.password}</span>
            </p>
          ) : (
            <p id="login-password-helper" className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
              {formFieldsCopy.password.helper}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isBusy}
          aria-busy={formStatus === 'loading'}
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-6 py-3 text-base font-semibold text-[var(--color-ink-on-brand)] transition-colors duration-150 hover:bg-[var(--color-brand-hover)] disabled:cursor-not-allowed disabled:opacity-55"
        >
          {formStatus === 'loading' ? (
            <>
              <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
              <span>{authCopy.login.submitProcessing}</span>
            </>
          ) : (
            <span>{authCopy.login.submitIdle}</span>
          )}
        </button>
      </form>

      <p className="border-t border-[var(--color-brand)]/20 pt-4 text-center text-sm text-[var(--color-ink)]">
        {authCopy.login.footerPrompt}{' '}
        <a
          href={authCopy.login.footerLinkHref}
          className="font-semibold text-[var(--color-brand)] underline underline-offset-4 hover:text-[var(--color-brand-hover)]"
        >
          {authCopy.login.footerLinkLabel}
        </a>
      </p>
    </div>
  );
}
