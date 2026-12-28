// Tiny typed API client. All requests are same-origin (nginx proxies /api).

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers as any) },
    ...options,
  });
  if (res.status === 401) {
    // session expired / not authenticated — let the app react
    throw new ApiError(401, 'not authenticated');
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new ApiError(res.status, data?.error ?? `request failed (${res.status})`, data?.details);
  }
  return data as T;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const api = {
  // auth
  me: () => request<{ authenticated: boolean; username?: string; role?: 'owner' | 'member' }>('/api/auth/me'),
  status: () => request<{ hasAdmin: boolean }>('/api/auth/status'),
  setup: (username: string, password: string, setupToken: string) =>
    request<{ ok: boolean }>('/api/auth/setup', { method: 'POST', body: JSON.stringify({ username, password, setupToken }) }),
  login: (username: string, password: string) =>
    request<{ ok: boolean; username: string; role: 'owner' | 'member' }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  register: (token: string, username: string, password: string) =>
    request<{ ok: boolean; username: string; role: 'owner' | 'member' }>('/api/auth/register', { method: 'POST', body: JSON.stringify({ token, username, password }) }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  updateAccount: (payload: { currentPassword: string; username?: string; newPassword?: string }) =>
    request<{ ok: boolean; username: string; role: 'owner' | 'member'; changed: string[] }>('/api/auth/account', { method: 'PATCH', body: JSON.stringify(payload) }),

  // users & invites (owner)
  users: () => request<import('./types').UserSummary[]>('/api/users'),
  deleteUser: (id: number) => request<{ ok: boolean }>(`/api/users/${id}`, { method: 'DELETE' }),
  invites: () => request<import('./types').Invite[]>('/api/invites'),
  createInvite: (note: string, expiresInDays: number) =>
    request<import('./types').Invite>('/api/invites', { method: 'POST', body: JSON.stringify({ note, expiresInDays }) }),
  revokeInvite: (id: number) => request<{ ok: boolean }>(`/api/invites/${id}/revoke`, { method: 'POST' }),
  inviteInfo: (token: string) => request<import('./types').InviteInfo>(`/api/invites/${token}`),

  // catalog
  catalog: () => request<import('./types').Catalog>('/api/catalog'),

  // bouquets
  listBouquets: (params?: { q?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<import('./types').BouquetSummary[]>(`/api/bouquets${suffix}`);
  },
  getBouquet: (id: number) => request<import('./types').BouquetDetail>(`/api/bouquets/${id}`),
  createBouquet: (draft: object) =>
    request<{ id: number }>('/api/bouquets', { method: 'POST', body: JSON.stringify(draft) }),
  updateBouquet: (id: number, draft: object) =>
    request<{ ok: boolean }>(`/api/bouquets/${id}`, { method: 'PUT', body: JSON.stringify(draft) }),
  deleteBouquet: (id: number) =>
    request<{ ok: boolean }>(`/api/bouquets/${id}`, { method: 'DELETE' }),
  duplicateBouquet: (id: number) =>
    request<{ id: number }>(`/api/bouquets/${id}/duplicate`, { method: 'POST' }),

  // presets
  presets: () => request<import('./types').Preset[]>('/api/presets'),
  saveAsPreset: (id: number, name: string, description?: string) =>
    request<{ id: number }>(`/api/bouquets/${id}/save-as-preset`, {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }),
  deletePreset: (id: number) =>
    request<{ ok: boolean }>(`/api/presets/${id}`, { method: 'DELETE' }),

  // publishing
  publish: (id: number) =>
    request<{ token: string; url: string }>(`/api/bouquets/${id}/publish`, { method: 'POST' }),
  publications: (id: number) =>
    request<Array<{ token: string; url: string; publishedAt: string; revoked: boolean }>>(
      `/api/bouquets/${id}/publications`,
    ),
  revoke: (token: string) =>
    request<{ ok: boolean }>(`/api/publications/${token}/revoke`, { method: 'POST' }),
  unpublish: (id: number) =>
    request<{ ok: boolean }>(`/api/bouquets/${id}/unpublish`, { method: 'POST' }),

  // public gift
  gift: (token: string) =>
    request<{ snapshot: import('./types').GiftSnapshot; publishedAt: string }>(`/api/gift/${token}`),
};
