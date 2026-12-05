// One place for every backend call the dashboard makes.

import { api } from './client.js';

export const authApi = {
  register: (organizationName, email, password) =>
    api.post('/api/auth/register', { organizationName, email, password }, { auth: false }),
  login: (email, password) => api.post('/api/auth/login', { email, password }, { auth: false }),
  me: () => api.get('/api/me'),
};

export const documentsApi = {
  list: () => api.get('/api/documents'),
  get: (id) => api.get(`/api/documents/${id}`),
  upload: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/api/documents', form);
  },
  remove: (id) => api.del(`/api/documents/${id}`),
  reprocess: (id) => api.post(`/api/documents/${id}/reprocess`),
};

export const assistantApi = {
  get: () => api.get('/api/assistant'),
  update: (settings) => api.patch('/api/assistant', settings), // { displayName?, welcomeMessage?, demoMode? }
  regenerateToken: () => api.post('/api/assistant/regenerate-token'),
  embedCode: () => api.get('/api/assistant/embed-code'), // { assistantUrl, iframe }
};

export const usageApi = {
  get: (days = 30) => api.get(`/api/usage?days=${days}`), // counts by outcome + recent questions
};
