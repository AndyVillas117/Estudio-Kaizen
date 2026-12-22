import { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { authCopy, formFieldsCopy } from '../../data/content';
import {
  ApiClientError,
  broadcastAuthChanged,
  registerStudent,
} from '../../lib/api';

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  career?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterForm() {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [career, setCareer] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [bannerError, setBannerError] = useState<string>('');

  function validate(): RegisterFieldErrors {
    const errors: RegisterFieldErrors = {};
    if (name.trim().length < 2) {
      errors.name = formFieldsCopy.name.error;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = formFieldsCopy.email.error;
    }
    const phoneDigits = phone.replace(/\D+/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 20) {
      errors.phone = formFieldsCopy.phone.error;
    }
    if (career.trim().length < 2) {
      errors.career = formFieldsCopy.career.error;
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
      const response = await registerStudent({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        career: career.trim(),
        password,
      });

      if (response.pendingApproval) {
        setFormStatus('success');
        setName('');
        setEmail('');
        setPhone('');
        setCareer('');
        setPassword('');
        return;
      }

      broadcastAuthChanged(response.user);
      setFormStatus('success');
      window.setTimeout(() => {
        window.location.assign('/mi-cuenta');
      }, 450);
    } catch (err) {
      setFormStatus('error');
      if (err instanceof ApiClientError) {
        if (err.isNetworkError) {
          setBannerError(authCopy.register.errorNetwork);
          return;
        }
        if (err.status === 409) {
          setBannerError(authCopy.register.error409);
          return;
        }
        if (err.status === 429) {
          setBannerError(authCopy.register.error429);
          return;
        }
        if (err.details.length > 0) {
          const nextErrors: RegisterFieldErrors = {};
          for (const detail of err.details) {
            if (detail.field === 'name') nextErrors.name = detail.message;
            if (detail.field === 'email') nextErrors.email = detail.message;
            if (detail.field === 'phone') nextErrors.phone = detail.message;
            if (detail.field === 'career') nextErrors.career = detail.message;
            if (detail.field === 'password') nextErrors.password = detail.message;
          }
          setFieldErrors(nextErrors);
        }
        setBannerError(err.message);
      } else {
        setBannerError(authCopy.register.errorNetwork);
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
          className="flex items-start gap-2.5 rounded-xl border border-[var(--color-whatsapp)] bg-[var(--color-success-bg)] p-3.5 text-sm font-semibold text-[var(--color-whatsapp-hover)]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Tu solicitud de cuenta fue enviada correctamente. El superusuario de Estudio Kaizen
            revisará y aprobará tu acceso antes de que puedas iniciar sesión.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Nombre y apellido */}
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            {formFieldsCopy.name.label}
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={isBusy}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder={formFieldsCopy.name.placeholder}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'register-name-error' : 'register-name-helper'}
            className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80 disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.name
                ? 'border-[var(--color-danger)] ring-1 ring-[var(--color-danger)]'
                : 'border-[var(--color-brand)] hover:border-[var(--color-brand-hover)]'
            }`}
          />
          {fieldErrors.name ? (
            <p
              id="register-name-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.name}</span>
            </p>
          ) : (
            <p id="register-name-helper" className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
              {formFieldsCopy.name.helper}
            </p>
          )}
        </div>

        {/* Correo electrónico */}
        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            {formFieldsCopy.email.label}
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isBusy}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder={formFieldsCopy.email.placeholder}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'register-email-error' : 'register-email-helper'}
            className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80 disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.email
                ? 'border-[var(--color-danger)] ring-1 ring-[var(--color-danger)]'
                : 'border-[var(--color-brand)] hover:border-[var(--color-brand-hover)]'
            }`}
          />
          {fieldErrors.email ? (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.email}</span>
            </p>
          ) : (
            <p id="register-email-helper" className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
              {formFieldsCopy.email.helper}
            </p>
          )}
        </div>

        {/* Teléfono / WhatsApp */}
        <div>
          <label
            htmlFor="register-phone"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            {formFieldsCopy.phone.label}
          </label>
          <input
            id="register-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            disabled={isBusy}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
            }}
            placeholder={formFieldsCopy.phone.placeholder}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? 'register-phone-error' : 'register-phone-helper'}
            className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80 disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.phone
                ? 'border-[var(--color-danger)] ring-1 ring-[var(--color-danger)]'
                : 'border-[var(--color-brand)] hover:border-[var(--color-brand-hover)]'
            }`}
          />
          {fieldErrors.phone ? (
            <p
              id="register-phone-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.phone}</span>
            </p>
          ) : (
            <p id="register-phone-helper" className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
              {formFieldsCopy.phone.helper}
            </p>
          )}
        </div>

        {/* Carrera universitaria */}
        <div>
          <label
            htmlFor="register-career"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            {formFieldsCopy.career.label}
          </label>
          <input
            id="register-career"
            name="career"
            type="text"
            list="kaizen-career-suggestions"
            required
            disabled={isBusy}
            value={career}
            onChange={(e) => {
              setCareer(e.target.value);
              if (fieldErrors.career) setFieldErrors((p) => ({ ...p, career: undefined }));
            }}
            placeholder={formFieldsCopy.career.placeholder}
            aria-invalid={Boolean(fieldErrors.career)}
            aria-describedby={
              fieldErrors.career ? 'register-career-error' : 'register-career-helper'
            }
            className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/80 disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.career
                ? 'border-[var(--color-danger)] ring-1 ring-[var(--color-danger)]'
                : 'border-[var(--color-brand)] hover:border-[var(--color-brand-hover)]'
            }`}
          />
          <datalist id="kaizen-career-suggestions">
            <option value="Derecho" />
            <option value="Ingeniería" />
            <option value="Diseño" />
            <option value="Administración" />
            <option value="Educación" />
            <option value="Comunicación Social" />
          </datalist>
          {fieldErrors.career ? (
            <p
              id="register-career-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.career}</span>
            </p>
          ) : (
            <p id="register-career-helper" className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
              {formFieldsCopy.career.helper}
            </p>
          )}
        </div>

        {/* Contraseña */}
        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            {formFieldsCopy.password.label}
          </label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              disabled={isBusy}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              placeholder={formFieldsCopy.password.placeholder}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'register-password-error' : 'register-password-helper'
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
              id="register-password-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.password}</span>
            </p>
          ) : (
            <p id="register-password-helper" className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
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
              <span>{authCopy.register.submitProcessing}</span>
            </>
          ) : (
            <span>{authCopy.register.submitIdle}</span>
          )}
        </button>

        <p className="text-center text-xs leading-relaxed text-[var(--color-ink-muted)]">
          {authCopy.register.privacyNote}
        </p>
      </form>

      <p className="border-t border-[var(--color-brand)]/20 pt-4 text-center text-sm text-[var(--color-ink)]">
        {authCopy.register.footerPrompt}{' '}
        <a
          href={authCopy.register.footerLinkHref}
          className="font-semibold text-[var(--color-brand)] underline underline-offset-4 hover:text-[var(--color-brand-hover)]"
        >
          {authCopy.register.footerLinkLabel}
        </a>
      </p>
    </div>
  );
}
