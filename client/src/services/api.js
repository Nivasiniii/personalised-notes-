const BASE_URL = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('notes_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('notes_token');
      localStorage.removeItem('notes_user');
    }
    const error = new Error(data.message || `Request failed with status ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
};

export const authApi = {
  async register(userData) {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return handleResponse(res);
  },

  async login(credentials) {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    return handleResponse(res);
  },

  async getMe() {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async updateProfile(profileData) {
    const res = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(profileData),
    });
    return handleResponse(res);
  },
};

export const notesApi = {
  async getNotes(filters = {}) {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.tag) params.append('tag', filters.tag);
    if (filters.pinned !== undefined) params.append('pinned', filters.pinned);
    if (filters.trashed !== undefined) params.append('trashed', filters.trashed);

    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${BASE_URL}/notes${query}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async getNoteById(id) {
    const res = await fetch(`${BASE_URL}/notes/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async createNote(noteData) {
    const res = await fetch(`${BASE_URL}/notes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(noteData),
    });
    return handleResponse(res);
  },

  async updateNote(id, noteData) {
    const res = await fetch(`${BASE_URL}/notes/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(noteData),
    });
    return handleResponse(res);
  },

  async deleteNote(id, permanent = false) {
    const query = permanent ? '?permanent=true' : '';
    const res = await fetch(`${BASE_URL}/notes/${id}${query}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async restoreNote(id) {
    const res = await fetch(`${BASE_URL}/notes/${id}/restore`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async emptyTrash() {
    const res = await fetch(`${BASE_URL}/notes/trash/empty`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async duplicateNote(id) {
    const res = await fetch(`${BASE_URL}/notes/${id}/duplicate`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async togglePin(id) {
    const res = await fetch(`${BASE_URL}/notes/${id}/pin`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },
};
