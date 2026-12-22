import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  LogOut,
  MessageSquareHeart,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import {
  accountCopy,
  brandAssets,
  formFieldsCopy,
  formatHuhuWhatsAppMessage,
} from '../../data/content';
import {
  ApiClientError,
  broadcastAuthChanged,
  deleteAdminUser,
  deleteConsultation,
  fetchAuthenticatedUserStrict,
  listAdminUsers,
  listConsultations,
  logoutStudent,
  updateAdminUserStatus,
  updateStudentProfile,
  type AdminUserItem,
  type ConsultationItem,
  type PublicUser,
  type UserStatus,
} from '../../lib/api';
import { buildWhatsAppUrl } from '../../lib/whatsapp';
import { WhatsAppIcon } from '../ui/BrandIcons';

interface ProfileErrors {
  name?: string;
  phone?: string;
  career?: string;
  avatarUrl?: string;
}

function formatConsultationDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}

function isValidHttpsUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function AccountDashboard() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoadingBoot, setIsLoadingBoot] = useState<boolean>(true);
  const [bootError, setBootError] = useState<string>('');
  const [avatarBroken, setAvatarBroken] = useState<boolean>(false);

  // Panel desplegable de datos de la cuenta (oculto por defecto)
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'requests' | 'admin'>('requests');

  // Estado formulario perfil
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [career, setCareer] = useState<string>('');
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [profileErrors, setProfileErrors] = useState<ProfileErrors>({});
  const [profileStatus, setProfileStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle'
  );
  const [profileBanner, setProfileBanner] = useState<string>('');

  // Estado solicitudes (lógica carrito sin ser carrito)
  const [consultations, setConsultations] = useState<readonly ConsultationItem[]>([]);
  const [totalConsultations, setTotalConsultations] = useState<number>(0);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [deletingConsultationId, setDeletingConsultationId] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState<boolean>(true);
  const [historyError, setHistoryError] = useState<string>('');

  // Estado panel superusuario (solo role === 'admin')
  const [adminUsers, setAdminUsers] = useState<readonly AdminUserItem[]>([]);
  const [adminCounts, setAdminCounts] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [adminStatusFilter, setAdminStatusFilter] = useState<'all' | UserStatus>('pending');
  const [adminSearch, setAdminSearch] = useState<string>('');
  const [adminPage, setAdminPage] = useState<number>(1);
  const [adminTotalPages, setAdminTotalPages] = useState<number>(1);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);
  const [adminError, setAdminError] = useState<string>('');
  const [adminActionUserId, setAdminActionUserId] = useState<string | null>(null);

  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const loadConsultationsHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const response = await listConsultations(1, 50);
      setConsultations(response.items);
      setTotalConsultations(response.pagination.total);
      setSelectedIds(new Set(response.items.map((item) => item.id)));
    } catch {
      setHistoryError(accountCopy.history.errorLabel);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const loadAdminUsers = useCallback(
    async (page = adminPage, status = adminStatusFilter, q = adminSearch) => {
      setAdminLoading(true);
      setAdminError('');
      try {
        const res = await listAdminUsers({ page, limit: 15, status, q });
        setAdminUsers(res.items);
        setAdminCounts(res.counts);
        setAdminTotalPages(Math.max(1, res.pagination.totalPages));
      } catch (err) {
        setAdminError(
          err instanceof ApiClientError
            ? err.message
            : 'No pudimos cargar el listado de usuarios.'
        );
      } finally {
        setAdminLoading(false);
      }
    },
    [adminPage, adminStatusFilter, adminSearch]
  );

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      setIsLoadingBoot(true);
      setBootError('');
      try {
        const currentUser = await fetchAuthenticatedUserStrict();
        if (!active) return;
        setUser(currentUser);
        setName(currentUser.name);
        setPhone(currentUser.phone);
        setCareer(currentUser.career);
        setAvatarUrl(currentUser.avatarUrl ?? '');
        setAvatarBroken(false);
        broadcastAuthChanged(currentUser);
        if (currentUser.role === 'admin') {
          setActiveTab('admin');
        }
        setIsLoadingBoot(false);
        await loadConsultationsHistory();
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          window.location.replace('/login');
          return;
        }
        setIsLoadingBoot(false);
        setHistoryLoading(false);
        setBootError(
          err instanceof ApiClientError
            ? err.message
            : 'No pudimos conectar con el servidor para cargar tu cuenta.'
        );
      }
    }

    bootstrap();

    const handleConsultationSaved = () => {
      loadConsultationsHistory();
    };

    window.addEventListener('kaizen:consultation-saved', handleConsultationSaved);
    return () => {
      active = false;
      window.removeEventListener('kaizen:consultation-saved', handleConsultationSaved);
    };
  }, [loadConsultationsHistory]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminUsers(adminPage, adminStatusFilter, adminSearch);
    }
  }, [user?.role, adminPage, adminStatusFilter, adminSearch, loadAdminUsers]);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutStudent();
    } catch {
      // Continuamos al login
    } finally {
      broadcastAuthChanged(null);
      window.location.assign('/login');
    }
  }

  function validateProfile(): ProfileErrors {
    const errs: ProfileErrors = {};
    if (name.trim().length < 2) {
      errs.name = formFieldsCopy.name.error;
    }
    const phoneDigits = phone.replace(/\D+/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 20) {
      errs.phone = formFieldsCopy.phone.error;
    }
    if (career.trim().length < 2) {
      errs.career = formFieldsCopy.career.error;
    }
    if (!isValidHttpsUrl(avatarUrl)) {
      errs.avatarUrl = 'Ingresa una URL HTTPS pública válida (ej. https://...).';
    }
    return errs;
  }

  async function handleProfileSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (profileStatus === 'loading') return;

    const validationErrors = validateProfile();
    if (Object.keys(validationErrors).length > 0) {
      setProfileErrors(validationErrors);
      setProfileStatus('error');
      setProfileBanner(accountCopy.profile.submitError);
      return;
    }

    setProfileErrors({});
    setProfileBanner('');
    setProfileStatus('loading');

    try {
      const updated = await updateStudentProfile({
        name: name.trim(),
        phone: phone.trim(),
        career: career.trim(),
        avatarUrl: avatarUrl.trim(),
      });
      setUser(updated);
      setAvatarBroken(false);
      broadcastAuthChanged(updated);
      setProfileStatus('success');
      setProfileBanner(accountCopy.profile.submitSuccess);
    } catch (err) {
      setProfileStatus('error');
      if (err instanceof ApiClientError) {
        if (err.details.length > 0) {
          const nextErrors: ProfileErrors = {};
          for (const detail of err.details) {
            if (detail.field === 'name') nextErrors.name = detail.message;
            if (detail.field === 'phone') nextErrors.phone = detail.message;
            if (detail.field === 'career') nextErrors.career = detail.message;
            if (detail.field === 'avatarUrl') nextErrors.avatarUrl = detail.message;
          }
          setProfileErrors(nextErrors);
        }
        setProfileBanner(err.message);
      } else {
        setProfileBanner(accountCopy.profile.submitError);
      }
    }
  }

  function toggleSelectConsultation(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === consultations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(consultations.map((c) => c.id)));
    }
  }

  async function handleDeleteConsultation(id: string) {
    if (deletingConsultationId) return;
    setDeletingConsultationId(id);
    try {
      await deleteConsultation(id);
      setConsultations((prev) => prev.filter((item) => item.id !== id));
      setTotalConsultations((prev) => Math.max(0, prev - 1));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch {
      setHistoryError('No pudimos eliminar esa solicitud. Inténtalo de nuevo.');
    } finally {
      setDeletingConsultationId(null);
    }
  }

  const selectedConsultations = useMemo(
    () => consultations.filter((item) => selectedIds.has(item.id)),
    [consultations, selectedIds]
  );

  function handleSendBundleToWhatsApp() {
    if (selectedConsultations.length === 0) return;

    const lines: string[] = [
      `Hola, equipo de Estudio Kaizen. Soy ${user?.name || 'estudiante'} y quiero consultar por estas solicitudes guardadas en mi cuenta:`,
      '',
    ];

    selectedConsultations.forEach((item, index) => {
      const details: string[] = [];
      if (item.careerContext) details.push(`Carrera/Área: ${item.careerContext}`);
      if (item.notes) details.push(`Detalle: ${item.notes}`);
      const suffix = details.length > 0 ? ` (${details.join(' · ')})` : '';
      lines.push(`${index + 1}. ${item.serviceName}${suffix}`);
    });

    if (user?.career) {
      lines.push('', `Carrera registrada: ${user.career}`);
    }
    lines.push('¿Me podrían indicar disponibilidad y pasos para iniciar?');

    const url = buildWhatsAppUrl(lines.join('\n'));
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function handleReconsultSingle(item: ConsultationItem) {
    const message = formatHuhuWhatsAppMessage({
      serviceName: item.serviceName,
      careerContext: item.careerContext || user?.career || 'Por definir',
      urgency: item.urgency || 'A coordinar',
      notes: item.notes || undefined,
      studentName: user?.name,
    });
    const url = buildWhatsAppUrl(message);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function handleAdminStatusChange(userId: string, status: 'approved' | 'rejected') {
    if (adminActionUserId) return;
    setAdminActionUserId(userId);
    setAdminError('');
    try {
      await updateAdminUserStatus(userId, status);
      await loadAdminUsers(adminPage, adminStatusFilter, adminSearch);
    } catch (err) {
      setAdminError(
        err instanceof ApiClientError
          ? err.message
          : 'No pudimos actualizar el estado del usuario.'
      );
    } finally {
      setAdminActionUserId(null);
    }
  }

  async function handleAdminDeleteUser(target: AdminUserItem) {
    if (adminActionUserId) return;
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar permanentemente la cuenta de "${target.name}" (${target.email})? Esta acción también borrará sus solicitudes.`
    );
    if (!confirmed) return;

    setAdminActionUserId(target.id);
    setAdminError('');
    try {
      await deleteAdminUser(target.id);
      await loadAdminUsers(adminPage, adminStatusFilter, adminSearch);
    } catch (err) {
      setAdminError(
        err instanceof ApiClientError ? err.message : 'No pudimos eliminar este usuario.'
      );
    } finally {
      setAdminActionUserId(null);
    }
  }

  function handleOpenHuhu() {
    window.dispatchEvent(new CustomEvent('kaizen:open-huhu', { detail: {} }));
  }

  if (isLoadingBoot) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-[var(--color-surface-subtle)]" />
          <div className="h-44 animate-pulse rounded-[20px] bg-[var(--color-surface-subtle)]" />
          <div className="h-64 animate-pulse rounded-[20px] bg-[var(--color-surface-subtle)]" />
        </div>
      </div>
    );
  }

  if (bootError || !user) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-[24px] border-[1.5px] border-[var(--color-brand)]/45 bg-[var(--color-surface-elevated)] p-8 shadow-[var(--shadow-card)]">
          <AlertCircle className="mx-auto h-10 w-10 text-[var(--color-danger)]" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-[var(--color-ink-strong)]">
            No pudimos cargar tu panel
          </h1>
          <p className="mt-2 text-base text-[var(--color-ink-muted)]">
            {bootError || 'Verifica tu conexión o vuelve a iniciar sesión.'}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink-on-brand)] hover:bg-[var(--color-brand-hover)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Reintentar</span>
            </button>
            <a
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
            >
              Ir a iniciar sesión
            </a>
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = user.role === 'admin';
  const showAvatarImg = Boolean(user.avatarUrl?.trim()) && !avatarBroken;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
      {/* Encabezado compacto con foto de perfil + botón desplegable de cuenta */}
      <div className="rounded-[24px] border-[1.5px] border-[var(--color-brand)]/35 bg-[var(--color-surface-elevated)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--color-brand)]/35 bg-[var(--color-surface)] text-lg font-bold text-[var(--color-brand)]">
              {showAvatarImg ? (
                <img
                  src={user.avatarUrl}
                  alt={`Foto de perfil de ${user.name}`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarBroken(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{getInitials(user.name)}</span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-[clamp(1.45rem,1.2rem+1vw,2rem)] font-bold leading-tight text-[var(--color-ink-strong)]">
                  {accountCopy.greetingPrefix} {user.name}
                </h1>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-brand)] px-2.5 py-0.5 text-xs font-semibold text-[#FDF9F4]">
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    Superusuario
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--color-ink-muted)] sm:text-sm">
                <span>{user.email}</span>
                {user.career && (
                  <span className="inline-flex items-center gap-1 text-[var(--color-ink)]">
                    <GraduationCap className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
                    {user.career}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              aria-expanded={isProfileOpen}
              aria-controls="account-profile-panel"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
            >
              <span>Datos de mi cuenta</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-brand)] transition-transform duration-200 ${
                  isProfileOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-[var(--color-brand)]/40 bg-[var(--color-surface-elevated)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)] disabled:opacity-55"
            >
              {isLoggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isLoggingOut ? accountCopy.logoutProcessing : accountCopy.logoutIdle}</span>
            </button>
          </div>
        </div>

        {/* Ventana desplegable de edición de perfil + foto por URL */}
        {isProfileOpen && (
          <div
            id="account-profile-panel"
            className="mt-6 border-t border-[var(--color-brand)]/20 pt-6"
          >
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-[var(--color-ink-strong)]">
                {accountCopy.profile.title}
              </h2>
              <p className="text-sm text-[var(--color-ink-muted)]">
                Actualiza tu información o agrega el enlace HTTPS de tu foto de perfil.
              </p>
            </div>

            {profileBanner && (
              <div
                role={profileStatus === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-sm font-medium ${
                  profileStatus === 'error'
                    ? 'border-[var(--color-danger)] bg-[var(--color-danger-bg)] text-[var(--color-danger)]'
                    : 'border-[var(--color-whatsapp)] bg-[var(--color-success-bg)] text-[var(--color-whatsapp-hover)]'
                }`}
              >
                {profileStatus === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{profileBanner}</span>
              </div>
            )}

            <form
              onSubmit={handleProfileSubmit}
              noValidate
              className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
                >
                  {formFieldsCopy.name.label}
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (profileErrors.name) setProfileErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  aria-invalid={Boolean(profileErrors.name)}
                  className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] ${
                    profileErrors.name
                      ? 'border-[var(--color-danger)]'
                      : 'border-[var(--color-border-control)]'
                  }`}
                />
                {profileErrors.name && (
                  <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">
                    {profileErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
                >
                  {formFieldsCopy.email.label}
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  readOnly
                  disabled
                  className="min-h-11 w-full cursor-not-allowed rounded-xl border-[1.5px] border-[var(--color-brand)]/35 bg-[var(--color-surface-subtle)]/70 px-3.5 py-2.5 text-base text-[var(--color-ink-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
                >
                  {formFieldsCopy.phone.label}
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (profileErrors.phone) setProfileErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  aria-invalid={Boolean(profileErrors.phone)}
                  className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] ${
                    profileErrors.phone
                      ? 'border-[var(--color-danger)]'
                      : 'border-[var(--color-border-control)]'
                  }`}
                />
                {profileErrors.phone && (
                  <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">
                    {profileErrors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-career"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
                >
                  {formFieldsCopy.career.label}
                </label>
                <input
                  id="profile-career"
                  type="text"
                  value={career}
                  onChange={(e) => {
                    setCareer(e.target.value);
                    if (profileErrors.career) setProfileErrors((prev) => ({ ...prev, career: undefined }));
                  }}
                  aria-invalid={Boolean(profileErrors.career)}
                  className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] ${
                    profileErrors.career
                      ? 'border-[var(--color-danger)]'
                      : 'border-[var(--color-border-control)]'
                  }`}
                />
                {profileErrors.career && (
                  <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">
                    {profileErrors.career}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="profile-avatar-url"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-ink)]"
                >
                  <ImageIcon className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                  <span>Foto de perfil (URL HTTPS)</span>
                </label>
                <input
                  id="profile-avatar-url"
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => {
                    setAvatarUrl(e.target.value);
                    if (profileErrors.avatarUrl) {
                      setProfileErrors((prev) => ({ ...prev, avatarUrl: undefined }));
                    }
                  }}
                  placeholder="https://ejemplo.com/mi-foto.jpg"
                  aria-invalid={Boolean(profileErrors.avatarUrl)}
                  className={`min-h-11 w-full rounded-xl border-[1.5px] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-base text-[var(--color-ink)] ${
                    profileErrors.avatarUrl
                      ? 'border-[var(--color-danger)]'
                      : 'border-[var(--color-border-control)]'
                  }`}
                />
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                  Usa un enlace HTTPS directo a tu imagen (déjalo vacío para usar tus iniciales).
                </p>
                {profileErrors.avatarUrl && (
                  <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">
                    {profileErrors.avatarUrl}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={profileStatus === 'loading'}
                  aria-busy={profileStatus === 'loading'}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-6 py-2.5 text-sm font-semibold text-[var(--color-ink-on-brand)] transition-colors hover:bg-[var(--color-brand-hover)] disabled:opacity-55"
                >
                  {profileStatus === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Actualizando...</span>
                    </>
                  ) : (
                    <span>Actualizar datos</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                >
                  Cerrar panel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Pestañas si el usuario es Superusuario */}
      {isAdmin && (
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Secciones de cuenta">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'admin'}
            onClick={() => setActiveTab('admin')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'admin'
                ? 'bg-[var(--color-brand)] text-[#FDF9F4]'
                : 'border border-[var(--color-brand)]/40 bg-[var(--color-surface-elevated)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Gestión de usuarios</span>
            {adminCounts.pending > 0 && (
              <span className="rounded-full bg-[#FDF9F4] px-2 py-0.5 text-xs font-bold text-[var(--color-brand)]">
                {adminCounts.pending} pendientes
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'requests'}
            onClick={() => setActiveTab('requests')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'requests'
                ? 'bg-[var(--color-brand)] text-[#FDF9F4]'
                : 'border border-[var(--color-brand)]/40 bg-[var(--color-surface-elevated)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
            }`}
          >
            <span>Mis solicitudes ({totalConsultations})</span>
          </button>
        </div>
      )}

      {/* PANEL SUPERUSUARIO */}
      {isAdmin && activeTab === 'admin' && (
        <section
          aria-labelledby="admin-users-heading"
          className="mt-6 rounded-[24px] border-[1.5px] border-[var(--color-brand)]/40 bg-[var(--color-surface-elevated)] p-6 shadow-[var(--shadow-card)]"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 id="admin-users-heading" className="text-xl font-semibold text-[var(--color-ink-strong)]">
                Gestión de usuarios y aprobaciones
              </h2>
              <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                Aprueba nuevas cuentas antes de que puedan acceder o elimina usuarios registrados.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={adminSearch}
                onChange={(e) => {
                  setAdminPage(1);
                  setAdminSearch(e.target.value);
                }}
                placeholder="Buscar por nombre, correo o carrera..."
                className="min-h-11 w-full rounded-xl border-[1.5px] border-[var(--color-brand)]/45 bg-[var(--color-surface)] pl-10 pr-3.5 text-sm text-[var(--color-ink)]"
              />
            </div>
          </div>

          {/* Filtros de estado escalables */}
          <div className="mt-5 flex flex-wrap gap-2">
            {(
              [
                { id: 'pending', label: `Pendientes (${adminCounts.pending})` },
                { id: 'approved', label: `Aprobados (${adminCounts.approved})` },
                { id: 'rejected', label: `Rechazados (${adminCounts.rejected})` },
                { id: 'all', label: `Todos (${adminCounts.total})` },
              ] as const
            ).map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setAdminPage(1);
                  setAdminStatusFilter(filter.id);
                }}
                className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  adminStatusFilter === filter.id
                    ? 'bg-[var(--color-brand)] text-[#FDF9F4]'
                    : 'border border-[var(--color-brand)]/35 bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {adminError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm font-medium text-[var(--color-danger)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{adminError}</span>
            </div>
          )}

          {adminLoading ? (
            <div className="mt-6 space-y-3">
              <div className="h-20 animate-pulse rounded-2xl bg-[var(--color-surface-subtle)]" />
              <div className="h-20 animate-pulse rounded-2xl bg-[var(--color-surface-subtle)]" />
            </div>
          ) : adminUsers.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-[var(--color-brand)]/30 bg-[var(--color-surface)]/55 p-6 text-center text-sm text-[var(--color-ink-muted)]">
              No hay usuarios que coincidan con este filtro.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {adminUsers.map((item) => {
                const isBusy = adminActionUserId === item.id;
                const isSelfOrAdmin = item.role === 'admin' || item.id === user.id;
                return (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[var(--color-brand)]/25 bg-[var(--color-surface)]/45 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-[var(--color-ink-strong)]">
                          {item.name}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.status === 'approved'
                              ? 'bg-[var(--color-success-bg)] text-[var(--color-whatsapp-hover)]'
                              : item.status === 'pending'
                                ? 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]'
                                : 'bg-[var(--color-danger-bg)] text-[var(--color-danger)]'
                          }`}
                        >
                          {item.status === 'approved'
                            ? 'Aprobado'
                            : item.status === 'pending'
                              ? 'Pendiente'
                              : 'Rechazado'}
                        </span>
                        {item.role === 'admin' && (
                          <span className="rounded-full bg-[var(--color-brand)] px-2 py-0.5 text-[11px] font-semibold text-[#FDF9F4]">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-ink-muted)] sm:text-sm">
                        {item.email} {item.phone ? `· ${item.phone}` : ''}
                        {item.career ? ` · ${item.career}` : ''}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Registrado el {formatConsultationDate(item.createdAt)} ·{' '}
                        {item.consultationsCount} solicitudes
                      </p>
                    </div>

                    {!isSelfOrAdmin && (
                      <div className="flex flex-wrap items-center gap-2">
                        {item.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAdminStatusChange(item.id, 'approved')}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[var(--color-whatsapp)] px-3.5 py-1.5 text-xs font-semibold text-[#FDF9F4] transition-colors hover:bg-[var(--color-whatsapp-hover)] disabled:opacity-55"
                          >
                            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Admitir</span>
                          </button>
                        )}
                        {item.status === 'pending' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAdminStatusChange(item.id, 'rejected')}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--color-brand)]/45 bg-[var(--color-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-55"
                          >
                            <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Rechazar</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleAdminDeleteUser(item)}
                          aria-label={`Eliminar cuenta de ${item.name}`}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--color-danger)]/45 bg-[var(--color-danger-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-danger)] hover:bg-[var(--color-danger)] hover:text-[#FDF9F4] disabled:opacity-55"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Borrar</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Paginación */}
          {adminTotalPages > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-[var(--color-brand)]/15 pt-4 text-sm">
              <button
                type="button"
                disabled={adminPage <= 1}
                onClick={() => setAdminPage((p) => Math.max(1, p - 1))}
                className="min-h-9 rounded-lg border border-[var(--color-brand)]/40 px-3 py-1.5 font-semibold text-[var(--color-ink)] disabled:opacity-45"
              >
                Anterior
              </button>
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                Página {adminPage} de {adminTotalPages}
              </span>
              <button
                type="button"
                disabled={adminPage >= adminTotalPages}
                onClick={() => setAdminPage((p) => Math.min(adminTotalPages, p + 1))}
                className="min-h-9 rounded-lg border border-[var(--color-brand)]/40 px-3 py-1.5 font-semibold text-[var(--color-ink)] disabled:opacity-45"
              >
                Siguiente
              </button>
            </div>
          )}
        </section>
      )}

      {/* PANEL DE SOLICITUDES CONSOLIDADAS (Carrito sin ser carrito) */}
      {(!isAdmin || activeTab === 'requests') && (
        <section
          aria-labelledby="history-card-heading"
          className="mt-6 rounded-[24px] border-[1.5px] border-[var(--color-brand)]/40 bg-[var(--color-surface-elevated)] p-6 shadow-[var(--shadow-card)]"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="history-card-heading"
                  className="text-xl font-semibold text-[var(--color-ink-strong)]"
                >
                  Registro de solicitudes
                </h2>
                <span className="inline-flex items-center rounded-full bg-[var(--color-sand)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-ink)]">
                  {totalConsultations}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                Selecciona los servicios que guardaste y envíalos todos juntos en un solo mensaje por
                WhatsApp.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/servicios"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-[var(--color-brand)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
              >
                + Agregar servicios
              </a>
              <button
                type="button"
                onClick={handleOpenHuhu}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-brand)]/45 bg-[var(--color-surface-elevated)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
              >
                <MessageSquareHeart className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                <span>Huhu</span>
              </button>
            </div>
          </div>

          {!historyLoading && consultations.length > 0 && (
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[var(--color-brand)]/25 bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[var(--color-ink)]">
                <input
                  type="checkbox"
                  checked={selectedIds.size === consultations.length && consultations.length > 0}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 accent-[var(--color-brand)]"
                />
                <span>
                  Seleccionadas: {selectedConsultations.length} de {consultations.length}
                </span>
              </label>

              <button
                type="button"
                disabled={selectedConsultations.length === 0}
                onClick={handleSendBundleToWhatsApp}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-whatsapp)] px-5 py-2.5 text-sm font-semibold text-[#FDF9F4] transition-colors hover:bg-[var(--color-whatsapp-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <WhatsAppIcon className="h-4.5 w-4.5 shrink-0" />
                <span>
                  Enviar {selectedConsultations.length > 1 ? `las ${selectedConsultations.length} solicitudes` : 'solicitud'} por WhatsApp
                </span>
              </button>
            </div>
          )}

          {historyLoading ? (
            <div className="mt-6 space-y-3" aria-busy="true">
              <div className="h-24 animate-pulse rounded-2xl bg-[var(--color-surface-subtle)]" />
              <div className="h-24 animate-pulse rounded-2xl bg-[var(--color-surface-subtle)]" />
            </div>
          ) : historyError ? (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-5 text-sm text-[var(--color-danger)]"
            >
              <p className="font-semibold">{historyError}</p>
              <button
                type="button"
                onClick={() => loadConsultationsHistory()}
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--color-brand)] px-4 py-2 text-xs font-semibold text-[var(--color-ink-on-brand)] hover:bg-[var(--color-brand-hover)]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{accountCopy.history.retryButtonLabel}</span>
              </button>
            </div>
          ) : consultations.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[var(--color-brand)]/40 bg-[var(--color-surface)]/55 p-8 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[var(--color-brand)]/35 bg-[#FDF9F4]">
                <img
                  src={brandAssets.huhuAvatar.src}
                  alt={brandAssets.huhuAvatar.alt}
                  width="80"
                  height="80"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[var(--color-ink-strong)]">
                Aún no tienes solicitudes guardadas
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--color-ink-muted)]">
                Explora el catálogo de servicios y elige “Guardar en solicitudes” para armar tu
                lista y enviarla completa por WhatsApp cuando estés listo.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href="/servicios"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-brand)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink-on-brand)] hover:bg-[var(--color-brand-hover)]"
                >
                  Explorar servicios
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {consultations.map((item) => {
                const isSelected = selectedIds.has(item.id);
                const isDeleting = deletingConsultationId === item.id;

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
                      isSelected
                        ? 'border-[var(--color-brand)]/55 bg-[var(--color-surface)]/70'
                        : 'border-[var(--color-brand)]/25 bg-[var(--color-surface)]/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectConsultation(item.id)}
                        aria-label={`Seleccionar ${item.serviceName}`}
                        className="mt-1.5 h-4 w-4 shrink-0 accent-[var(--color-brand)]"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-semibold text-[var(--color-ink-strong)] sm:text-lg">
                              {item.serviceName}
                            </h3>
                            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-muted)]">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{formatConsultationDate(item.createdAt)}</span>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleReconsultSingle(item)}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--color-brand)]/40 bg-[var(--color-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5 text-[var(--color-whatsapp)]" />
                              <span>Enviar solo esta</span>
                            </button>

                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteConsultation(item.id)}
                              aria-label={`Quitar ${item.serviceName} de solicitudes`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-danger)]/35 bg-[var(--color-danger-bg)] text-[var(--color-danger)] hover:bg-[var(--color-danger)] hover:text-[#FDF9F4] disabled:opacity-50"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              ) : (
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>

                        {(item.careerContext || item.notes) && (
                          <div className="mt-2.5 flex flex-wrap gap-2 text-xs text-[var(--color-ink)]">
                            {item.careerContext && (
                              <span className="rounded-lg border border-[var(--color-brand)]/25 bg-[var(--color-surface-elevated)] px-2.5 py-1">
                                <strong>Área:</strong> {item.careerContext}
                              </span>
                            )}
                            {item.notes && (
                              <span className="rounded-lg border border-[var(--color-brand)]/25 bg-[var(--color-surface-elevated)] px-2.5 py-1">
                                <strong>Nota:</strong> {item.notes}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
