export type UserRole = 'student' | 'admin';

export type UserStatus = 'pending' | 'approved' | 'rejected';

export type ConsultationSource = 'catalog' | 'chatbot';

export interface PublicUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly career: string;
  readonly avatarUrl: string;
  readonly role: UserRole;
  readonly status: UserStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AdminUserItem extends PublicUser {
  readonly consultationsCount: number;
}

export interface AdminUsersResponse {
  readonly items: readonly AdminUserItem[];
  readonly counts: {
    readonly total: number;
    readonly pending: number;
    readonly approved: number;
    readonly rejected: number;
  };
  readonly pagination: PaginationMeta;
}

export interface RegisterResponse {
  readonly user: PublicUser;
  readonly pendingApproval: boolean;
  readonly message?: string;
}

export interface ConsultationItem {
  readonly id: string;
  readonly userId: string;
  readonly serviceSlug: string;
  readonly serviceName: string;
  readonly careerContext: string | null;
  readonly urgency: string | null;
  readonly notes: string | null;
  readonly source: ConsultationSource;
  readonly createdAt: string;
}

export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

export interface BackendFieldDetail {
  readonly field: string;
  readonly message: string;
}

export interface BackendErrorPayload {
  readonly code: string;
  readonly message: string;
  readonly details?: readonly BackendFieldDetail[];
}

export interface RegisterPayload {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly career: string;
  readonly password: string;
}

export interface LoginPayload {
  readonly email: string;
  readonly password: string;
}

export interface UpdateProfilePayload {
  readonly name: string;
  readonly phone: string;
  readonly career: string;
  readonly avatarUrl?: string;
}

export interface CreateConsultationPayload {
  readonly serviceSlug: string;
  readonly serviceName: string;
  readonly careerContext?: string;
  readonly urgency?: string;
  readonly notes?: string;
  readonly source: ConsultationSource;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: readonly BackendFieldDetail[];
  public readonly isNetworkError: boolean;

  constructor(options: {
    message: string;
    status: number;
    code: string;
    details?: readonly BackendFieldDetail[];
    isNetworkError?: boolean;
  }) {
    super(options.message);
    this.name = 'ApiClientError';
    this.status = options.status;
    this.code = options.code;
    this.details = options.details ?? [];
    this.isNetworkError = options.isNetworkError ?? false;
  }
}

const DEFAULT_API_URL = 'http://localhost:4000/api/v1';

export function getApiBaseUrl(): string {
  const configured = import.meta.env.PUBLIC_API_URL;
  const base = typeof configured === 'string' && configured.trim().length > 0
    ? configured.trim()
    : DEFAULT_API_URL;
  return base.replace(/\/+$/, '');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseErrorEnvelope(rawBody: unknown): BackendErrorPayload | null {
  if (!isRecord(rawBody) || !isRecord(rawBody.error)) {
    return null;
  }
  const errObj = rawBody.error;
  const code = typeof errObj.code === 'string' ? errObj.code : 'API_ERROR';
  const message =
    typeof errObj.message === 'string'
      ? errObj.message
      : 'No pudimos completar la solicitud en este momento.';
  const details: BackendFieldDetail[] = [];

  if (Array.isArray(errObj.details)) {
    for (const item of errObj.details) {
      if (isRecord(item) && typeof item.field === 'string' && typeof item.message === 'string') {
        details.push({ field: item.field, message: item.message });
      }
    }
  }

  return { code, message, details };
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      credentials: 'include',
      headers,
    });
  } catch {
    throw new ApiClientError({
      message:
        'No pudimos conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.',
      status: 0,
      code: 'NETWORK_ERROR',
      isNetworkError: true,
    });
  }

  let parsedBody: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    const envelope = parseErrorEnvelope(parsedBody);
    throw new ApiClientError({
      message:
        envelope?.message ??
        'Ocurrió un inconveniente al comunicarnos con el servidor. Inténtalo de nuevo.',
      status: response.status,
      code: envelope?.code ?? `HTTP_${response.status}`,
      details: envelope?.details ?? [],
    });
  }

  return parsedBody as T;
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  try {
    const data = await apiRequest<{ user: PublicUser }>('/auth/me', {
      method: 'GET',
    });
    return data.user;
  } catch (err) {
    if (err instanceof ApiClientError && (err.status === 401 || err.isNetworkError)) {
      return null;
    }
    throw err;
  }
}

export async function fetchAuthenticatedUserStrict(): Promise<PublicUser> {
  const data = await apiRequest<{ user: PublicUser }>('/auth/me', {
    method: 'GET',
  });
  return data.user;
}

export async function registerStudent(payload: RegisterPayload): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginStudent(payload: LoginPayload): Promise<PublicUser> {
  const data = await apiRequest<{ user: PublicUser }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function googleAuthStudent(credential: string): Promise<PublicUser> {
  const data = await apiRequest<{ user: PublicUser }>('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });
  return data.user;
}

export async function logoutStudent(): Promise<void> {
  await apiRequest<{ ok: boolean }>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function updateStudentProfile(payload: UpdateProfilePayload): Promise<PublicUser> {
  const data = await apiRequest<{ user: PublicUser }>('/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function listConsultations(
  page = 1,
  limit = 20
): Promise<{ items: readonly ConsultationItem[]; pagination: PaginationMeta }> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<{ items: readonly ConsultationItem[]; pagination: PaginationMeta }>(
    `/consultations?${query.toString()}`,
    { method: 'GET' }
  );
}

export async function createConsultation(
  payload: CreateConsultationPayload
): Promise<ConsultationItem> {
  const data = await apiRequest<{ consultation: ConsultationItem }>('/consultations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.consultation;
}

export async function deleteConsultation(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/consultations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function listAdminUsers(params: {
  page?: number;
  limit?: number;
  status?: 'all' | UserStatus;
  q?: string;
} = {}): Promise<AdminUsersResponse> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 20),
    status: params.status ?? 'all',
  });
  if (params.q && params.q.trim().length > 0) {
    query.set('q', params.q.trim());
  }
  return apiRequest<AdminUsersResponse>(`/admin/users?${query.toString()}`, {
    method: 'GET',
  });
}

export async function updateAdminUserStatus(
  userId: string,
  status: 'approved' | 'rejected'
): Promise<PublicUser> {
  const data = await apiRequest<{ user: PublicUser }>(
    `/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
  return data.user;
}

export async function deleteAdminUser(userId: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/admin/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}

export function broadcastAuthChanged(user: PublicUser | null): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<{ user: PublicUser | null }>('kaizen:auth-changed', {
        detail: { user },
      })
    );
  }
}
