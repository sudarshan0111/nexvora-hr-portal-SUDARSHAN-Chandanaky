const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8787').replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string; db: boolean }>('/api/health'),
  getPeople: () => request<Array<Record<string, unknown>>>('/api/people'),
  createPerson: (payload: Record<string, unknown>) =>
    request('/api/people', { method: 'POST', body: JSON.stringify(payload) }),
  updatePerson: (id: string, payload: Record<string, unknown>) =>
    request(`/api/people/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getTasks: () => request<Array<Record<string, unknown>>>('/api/tasks'),
  getTask: (id: string) => request<Record<string, unknown>>(`/api/tasks/${id}`),
  createTask: (payload: Record<string, unknown>) =>
    request<{ id: string }>('/api/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateAssignee: (taskId: string, personId: string, payload: Record<string, unknown>) =>
    request(`/api/tasks/${taskId}/assignees/${personId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  reviewTask: (taskId: string, payload: Record<string, unknown>) =>
    request<{ ok: boolean; status: string }>(`/api/tasks/${taskId}/review`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  addComment: (taskId: string, payload: Record<string, unknown>) =>
    request<{ id: string }>(`/api/tasks/${taskId}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getNotifications: (recipientId?: string) =>
    request<Array<Record<string, unknown>>>(
      recipientId ? `/api/notifications?recipient_id=${encodeURIComponent(recipientId)}` : '/api/notifications'
    ),
  markNotificationRead: (id: string) =>
    request<{ ok: boolean }>(`/api/notifications/${id}/read`, { method: 'PATCH' }),
};