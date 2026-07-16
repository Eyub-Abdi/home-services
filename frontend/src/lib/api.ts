import type {
  BuyerLead,
  BuyerLeadInput,
  BuyerLeadStats,
  Fundi,
  FundiInput,
  FundiRequest,
  FundiRequestInput,
  FundiRequestStats,
  FundiStats,
  Listing,
  ListingInput,
  ListingStats,
  ModerateListingInput,
  Paginated,
  UploadedFile,
  ViewingRequest,
  ViewingRequestInput,
  ViewingRequestStats,
} from '@/types';

const TOKEN_KEY = 'zanzibar_admin_token';
// Empty base → same-origin, proxied to the API in dev (see vite.config.ts).
const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/** Error carrying the backend's consistent envelope (message + field details). */
export class ApiError extends Error {
  status: number;
  details?: string[];
  constructor(message: string, status: number, details?: string[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  /** When body is FormData, skip JSON serialization + content-type. */
  isFormData?: boolean;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, isFormData, signal } = options;
  const token = getToken();

  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method,
      headers,
      signal,
      body: isFormData
        ? (body as FormData)
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
    });
  } catch {
    throw new ApiError(
      'Cannot reach the server. Check your connection and that the API is running.',
      0,
    );
  }

  if (response.status === 401) {
    // Session invalid/expired — let the auth layer react (redirect to login).
    clearToken();
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
  }

  if (response.status === 204) return undefined as T;

  let payload: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const body = (payload ?? {}) as {
      message?: string;
      details?: string[];
    };
    throw new ApiError(
      body.message ?? `Request failed (${response.status}).`,
      response.status,
      body.details,
    );
  }

  return payload as T;
}

function toQuery(params: object): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

// ── Query param shapes ───────────────────────────────────────────────────────
export interface ListingListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  listingType?: string;
  status?: string;
  area?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FundiListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  trade?: string;
  area?: string;
  verified?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ViewingListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  listingId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BuyerLeadListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  listingType?: string;
  area?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface RequestListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  fundiId?: string;
  area?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ── API surface ──────────────────────────────────────────────────────────────
export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ accessToken: string; user: import('@/types').AdminUser }>(
        '/auth/login',
        { method: 'POST', body: { email, password } },
      ),
    me: () => request<import('@/types').AdminUser>('/auth/me'),
    updateProfile: (input: import('@/types').UpdateProfileInput) =>
      request<import('@/types').AdminUser>('/auth/me', {
        method: 'PATCH',
        body: input,
      }),
    changePassword: (input: import('@/types').ChangePasswordInput) =>
      request<{ success: boolean }>('/auth/change-password', {
        method: 'POST',
        body: input,
      }),
  },

  listings: {
    list: (params: ListingListParams, signal?: AbortSignal) =>
      request<Paginated<Listing>>(`/listings${toQuery(params)}`, { signal }),
    stats: () => request<ListingStats>('/listings/stats'),
    get: (id: string) => request<Listing>(`/listings/${id}`),
    create: (input: ListingInput) =>
      request<Listing>('/listings', { method: 'POST', body: input }),
    update: (id: string, input: Partial<ListingInput>) =>
      request<Listing>(`/listings/${id}`, { method: 'PATCH', body: input }),
    moderate: (id: string, input: ModerateListingInput) =>
      request<Listing>(`/listings/${id}/moderate`, {
        method: 'PATCH',
        body: input,
      }),
    remove: (id: string) =>
      request<{ id: string; deleted: boolean }>(`/listings/${id}`, {
        method: 'DELETE',
      }),
  },

  fundis: {
    list: (params: FundiListParams, signal?: AbortSignal) =>
      request<Paginated<Fundi>>(`/fundis${toQuery(params)}`, { signal }),
    stats: () => request<FundiStats>('/fundis/stats'),
    get: (id: string) => request<Fundi>(`/fundis/${id}`),
    create: (input: FundiInput) =>
      request<Fundi>('/fundis', { method: 'POST', body: input }),
    update: (id: string, input: Partial<FundiInput>) =>
      request<Fundi>(`/fundis/${id}`, { method: 'PATCH', body: input }),
    verify: (id: string, verified: boolean) =>
      request<Fundi>(`/fundis/${id}/verify`, {
        method: 'PATCH',
        body: { verified },
      }),
    remove: (id: string) =>
      request<{ id: string; deleted: boolean }>(`/fundis/${id}`, {
        method: 'DELETE',
      }),
  },

  requests: {
    list: (params: RequestListParams, signal?: AbortSignal) =>
      request<Paginated<FundiRequest>>(`/requests${toQuery(params)}`, { signal }),
    stats: () => request<FundiRequestStats>('/requests/stats'),
    get: (id: string) => request<FundiRequest>(`/requests/${id}`),
    create: (input: FundiRequestInput) =>
      request<FundiRequest>('/requests', { method: 'POST', body: input }),
    update: (id: string, input: Partial<FundiRequestInput>) =>
      request<FundiRequest>(`/requests/${id}`, { method: 'PATCH', body: input }),
    remove: (id: string) =>
      request<{ id: string; deleted: boolean }>(`/requests/${id}`, {
        method: 'DELETE',
      }),
  },

  viewings: {
    list: (params: ViewingListParams, signal?: AbortSignal) =>
      request<Paginated<ViewingRequest>>(`/viewing-requests${toQuery(params)}`, {
        signal,
      }),
    stats: () => request<ViewingRequestStats>('/viewing-requests/stats'),
    get: (id: string) => request<ViewingRequest>(`/viewing-requests/${id}`),
    create: (input: ViewingRequestInput) =>
      request<ViewingRequest>('/viewing-requests', {
        method: 'POST',
        body: input,
      }),
    update: (id: string, input: Partial<ViewingRequestInput>) =>
      request<ViewingRequest>(`/viewing-requests/${id}`, {
        method: 'PATCH',
        body: input,
      }),
    remove: (id: string) =>
      request<{ id: string; deleted: boolean }>(`/viewing-requests/${id}`, {
        method: 'DELETE',
      }),
  },

  leads: {
    list: (params: BuyerLeadListParams, signal?: AbortSignal) =>
      request<Paginated<BuyerLead>>(`/buyer-leads${toQuery(params)}`, { signal }),
    stats: () => request<BuyerLeadStats>('/buyer-leads/stats'),
    get: (id: string) => request<BuyerLead>(`/buyer-leads/${id}`),
    create: (input: BuyerLeadInput) =>
      request<BuyerLead>('/buyer-leads', { method: 'POST', body: input }),
    update: (id: string, input: Partial<BuyerLeadInput>) =>
      request<BuyerLead>(`/buyer-leads/${id}`, { method: 'PATCH', body: input }),
    remove: (id: string) =>
      request<{ id: string; deleted: boolean }>(`/buyer-leads/${id}`, {
        method: 'DELETE',
      }),
  },

  uploads: {
    image: async (file: File): Promise<UploadedFile> => {
      const form = new FormData();
      form.append('file', file);
      return request<UploadedFile>('/uploads/image', {
        method: 'POST',
        body: form,
        isFormData: true,
      });
    },
    images: async (files: File[]): Promise<UploadedFile[]> => {
      const form = new FormData();
      files.forEach((f) => form.append('files', f));
      const res = await request<{ files: UploadedFile[] }>('/uploads/images', {
        method: 'POST',
        body: form,
        isFormData: true,
      });
      return res.files;
    },
  },
};
