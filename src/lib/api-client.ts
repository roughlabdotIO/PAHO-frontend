const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

// ---------- tipi condivisi ----------

export type ApiTopic = {
  id: number;
  topic: string;
  display_name: string | null;
  is_active: boolean;
};

export type ApiContact = {
  id: number;
  name: string;
  mqtt_topic: string;
  avatar_url: string | null;
  status: string;
};

export type ApiMessage = {
  id: number;
  topic: string;
  payload: string;
  sender_type: string;
  timestamp: string;
  ai_tone: string | null;
  ai_sentiment: string | null;
};

export type ApiUser = {
  id: number;
  display_name: string;
  is_admin: boolean;
  avatar_url: string | null;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  user_id: number;
  display_name: string;
  is_admin: boolean;
};

// ---------- fetch wrapper ----------

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
};

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.token) headers['Authorization'] = `Bearer ${opts.token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
    throw new Error(err.detail ?? `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---------- Auth ----------

export const authApi = {
  login: (code: string, display_name: string) =>
    request<TokenResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: { code, display_name },
    }),

  requestAccess: (display_name: string, note?: string) =>
    request('/api/v1/auth/request-access', {
      method: 'POST',
      body: { display_name, note },
    }),
};

// ---------- Users ----------

export const usersApi = {
  me: (token: string) =>
    request<ApiUser>('/api/v1/users/me', { token }),
};

// ---------- Topics ----------

export const topicsApi = {
  list: (token: string) =>
    request<ApiTopic[]>('/api/v1/topics/', { token }),

  add: (token: string, topic: string, display_name?: string) =>
    request<ApiTopic>('/api/v1/topics/', {
      method: 'POST',
      body: { topic, display_name },
      token,
    }),

  remove: (token: string, id: number) =>
    request<void>(`/api/v1/topics/${id}`, { method: 'DELETE', token }),
};

// ---------- Contacts ----------

export const contactsApi = {
  list: (token: string) =>
    request<ApiContact[]>('/api/v1/contacts/', { token }),

  add: (token: string, name: string, mqtt_topic: string) =>
    request<ApiContact>('/api/v1/contacts/', {
      method: 'POST',
      body: { name, mqtt_topic },
      token,
    }),

  delete: (token: string, id: number) =>
    request<void>(`/api/v1/contacts/${id}`, { method: 'DELETE', token }),
};

// ---------- Messages ----------

export const messagesApi = {
  byTopic: (token: string, topic: string, limit = 50) =>
    request<{ topic: string; messages: ApiMessage[]; total: number }>(
      `/api/v1/messages/${topic}?limit=${limit}`,
      { token }
    ),
};
