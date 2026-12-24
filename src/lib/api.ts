const envBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
const BASE_URL = (envBase || 'http://127.0.0.1:8787').replace(/\/+$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('nexvora_token');
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch (err) {
    throw new Error(
      `Could not reach the API at ${BASE_URL}${path}: ${
        err instanceof Error ? err.message : String(err)
      }`,
    );
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Request to ${path} failed with status ${res.status}${text ? `: ${text}` : ''}`,
    );
  }
  return res.json() as Promise<T>;
}

const enc = (value: string) => encodeURIComponent(value);

export const api = {
  health: () => request<{ status: string; db: boolean }>('/api/health'),
  getPeople: () => request<Array<Record<string, unknown>>>('/api/people'),
  createPerson: (payload: {
    name: string;
    email: string;
    role: string;
    type: string;
    status: string;
    department: string;
    reporting_to_id?: string | null;
  }) =>
    request<Record<string, unknown>>('/api/people', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updatePerson: (
    id: string,
    payload: Partial<{
      name: string;
      role: string;
      type: string;
      status: string;
      department: string;
      reporting_to_id: string | null;
    }>,
  ) =>
    request<Record<string, unknown>>(`/api/people/${enc(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deletePerson: (id: string) =>
    request<{ ok: boolean }>(`/api/people/${enc(id)}`, { method: 'DELETE' }),

  getTasks: () => request<Array<Record<string, unknown>>>('/api/tasks'),
  getTask: (id: string) => request<Record<string, unknown>>(`/api/tasks/${enc(id)}`),
  createTask: (payload: Record<string, unknown>) =>
    request<{ id: string }>('/api/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  deleteTask: (id: string) =>
    request<{ ok: boolean }>(`/api/tasks/${enc(id)}`, { method: 'DELETE' }),
  updateAssignee: (taskId: string, personId: string, payload: Record<string, unknown>) =>
    request(`/api/tasks/${enc(taskId)}/assignees/${enc(personId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  reviewTask: (taskId: string, payload: Record<string, unknown>) =>
    request<{ ok: boolean; status: string }>(`/api/tasks/${enc(taskId)}/review`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  addComment: (taskId: string, payload: Record<string, unknown>) =>
    request<{ id: string }>(`/api/tasks/${enc(taskId)}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getNotifications: (recipientId?: string) =>
    request<Array<Record<string, unknown>>>(
      recipientId
        ? `/api/notifications?recipient_id=${enc(recipientId)}`
        : '/api/notifications',
    ),
  markNotificationRead: (id: string) =>
    request<{ ok: boolean }>(`/api/notifications/${enc(id)}/read`, { method: 'PATCH' }),
};