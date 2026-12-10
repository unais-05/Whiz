const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
  id: string;
  username: string;
  email: string;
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
      body: JSON.stringify({ lookupKey }),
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
};
