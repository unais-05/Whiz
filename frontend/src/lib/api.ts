const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getDeviceId(): string {
  const key = 'whiz_device_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const rawText = await res.text();
  let data: Record<string, unknown> & { message?: string } = {};

  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    throw new Error(
      `Server returned an unexpected response (${res.status}). Check VITE_API_URL.`
    );
  }

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data as T;
}

export type User = {
  id?: string;
  _id?: string;
  username: string;
  email: string;
  role?: 'user' | 'admin';
  createdAt?: string;
};

export type AuthResponse = {
  status: string;
  token: string;
  data: { user: User };
};

export type SecretSummary = {
  _id: string;
  id?: string;
  lookupKey: string;
  phrase: string;
  code: string;
  burnAfterReading: boolean;
  burnAfterSeconds: number;
  views: number;
  createdAt: string;
};

export type UnlockedSecret = {
  message: string;
  burnAfterReading: boolean;
  burnAfterSeconds: number;
  createdAt: string;
};

export type Confession = {
  _id: string;
  from?: string;
  to?: string;
  hintBranch?: string;
  hintYear?: string;
  hintGender?: string;
  text: string;
  likes?: number;
  createdAt: string;
};

export type AdminSecretItem = {
  _id: string;
  phrase: string;
  lookupKey: string;
  burnAfterReading: boolean;
  burnAfterSeconds: number;
  views: number;
  createdAt: string;
  creator?: { username: string; email: string } | null;
};

export type ReportedConfession = {
  _id: string;
  text: string;
  isHidden: boolean;
  createdAt: string;
  reports: {
    _id: string;
    reason: string;
    message: string;
    createdAt: string;
    reporter?: { username: string; email: string } | null;
  }[];
};

export type AdminOverview = {
  analytics: {
    totalUsers: number;
    totalSecrets: number;
    totalConfessions: number;
    hiddenConfessions: number;
    openReportsCount: number;
  };
  users: User[];
  secrets: AdminSecretItem[];
  reportedConfessions: ReportedConfession[];
};

export const api = {
  signup: (username: string, email: string, password: string) =>
    request<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: (token: string) =>
    request<{ status: string; data: { user: User } }>('/auth/me', {}, token),

  createSecret: (
    token: string,
    payload: {
      phrase: string;
      message: string;
      burnAfterReading: boolean;
      burnAfterSeconds: number;
    }
  ) =>
    request<{ status: string; data: { secret: SecretSummary } }>(
      '/secrets',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  unlockSecret: (lookupKey: string) =>
    request<{ status: string; data: UnlockedSecret }>('/secrets/unlock', {
      method: 'POST',
      body: JSON.stringify({ lookupKey, deviceId: getDeviceId() }),
    }),

  getMySecrets: (token: string) =>
    request<{ status: string; results: number; data: { secrets: SecretSummary[] } }>(
      '/secrets/my',
      {},
      token
    ),

  deleteSecret: (token: string, id: string) =>
    request<{ status: string; message: string }>(
      `/secrets/${id}`,
      { method: 'DELETE' },
      token
    ),

  getConfessions: () =>
    request<{ status: string; results: number; data: { confessions: Confession[] } }>(
      '/confessions'
    ),

  createConfession: (payload: {
    text: string;
    from?: string;
    to?: string;
    hintBranch?: string;
    hintYear?: string;
    hintGender?: string;
  }) =>
    request<{ status: string; data: { confession: Confession } }>('/confessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  reportConfession: (
    token: string,
    id: string,
    reason: string,
    message: string
  ) =>
    request<{ status: string; message: string }>(
      `/confessions/${id}/report`,
      {
        method: 'POST',
        body: JSON.stringify({ reason, message }),
      },
      token
    ),

  likeConfession: (id: string) =>
    request<{ status: string; data: { likes: number } }>(
      `/confessions/${id}/like`,
      {
        method: 'POST',
        body: JSON.stringify({ deviceId: getDeviceId() }),
      }
    ),

  getAdminOverview: (token: string) =>
    request<{ status: string; data: AdminOverview }>(
      '/admin/overview',
      {},
      token
    ),

  toggleHideConfession: (token: string, id: string) =>
    request<{ status: string; data: { id: string; isHidden: boolean } }>(
      `/admin/confessions/${id}/toggle-hide`,
      { method: 'PATCH' },
      token
    ),
};
