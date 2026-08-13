import api from './api';

export const authService = {
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (data) => api.put('/auth/profile', data).then((r) => r.data),
  changePassword: (data) => api.put('/auth/change-password', data).then((r) => r.data),
};

export const userService = {
  list: (params) => api.get('/users', { params }).then((r) => r.data),
  get: (id) => api.get(`/users/${id}`).then((r) => r.data),
  create: (data) => api.post('/users', data).then((r) => r.data),
  update: (id, data) => api.put(`/users/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/users/${id}`).then((r) => r.data),
  setStatus: (id, isActive) => api.patch(`/users/${id}/status`, { isActive }).then((r) => r.data),
};

export const lawyerService = {
  list: () => api.get('/lawyers').then((r) => r.data),
  get: (id) => api.get(`/lawyers/${id}`).then((r) => r.data),
  create: (data) => api.post('/lawyers', data).then((r) => r.data),
  update: (id, data) => api.put(`/lawyers/${id}`, data).then((r) => r.data),
};

export const clientService = {
  list: () => api.get('/clients').then((r) => r.data),
  get: (id) => api.get(`/clients/${id}`).then((r) => r.data),
  create: (data) => api.post('/clients', data).then((r) => r.data),
  update: (id, data) => api.put(`/clients/${id}`, data).then((r) => r.data),
};

export const caseService = {
  list: (params) => api.get('/cases', { params }).then((r) => r.data),
  mine: () => api.get('/cases/mine').then((r) => r.data),
  get: (id) => api.get(`/cases/${id}`).then((r) => r.data),
  create: (data) => api.post('/cases', data).then((r) => r.data),
  update: (id, data) => api.put(`/cases/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/cases/${id}`).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/cases/${id}/status`, { status }).then((r) => r.data),
  assignLawyer: (id, lawyerId) => api.patch(`/cases/${id}/assign-lawyer`, { lawyerId }).then((r) => r.data),
  assignStaff: (id, staffIds) => api.patch(`/cases/${id}/assign-staff`, { staffIds }).then((r) => r.data),
};

export const documentService = {
  upload: (caseId, file, visibility = 'internal') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('case', caseId);
    fd.append('visibility', visibility);
    return api.post('/documents/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
  },
  listForCase: (caseId) => api.get(`/documents/case/${caseId}`).then((r) => r.data),
  get: (id) => api.get(`/documents/${id}`).then((r) => r.data),
  setVisibility: (id, visibility) => api.patch(`/documents/${id}/visibility`, { visibility }).then((r) => r.data),
  remove: (id) => api.delete(`/documents/${id}`).then((r) => r.data),
};

export const hearingService = {
  list: (params) => api.get('/hearings', { params }).then((r) => r.data),
  forCase: (caseId) => api.get(`/hearings/case/${caseId}`).then((r) => r.data),
  create: (data) => api.post('/hearings', data).then((r) => r.data),
  update: (id, data) => api.put(`/hearings/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/hearings/${id}`).then((r) => r.data),
};

export const taskService = {
  list: (params) => api.get('/tasks', { params }).then((r) => r.data),
  get: (id) => api.get(`/tasks/${id}`).then((r) => r.data),
  create: (data) => api.post('/tasks', data).then((r) => r.data),
  update: (id, data) => api.put(`/tasks/${id}`, data).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }).then((r) => r.data),
  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),
};

export const noteService = {
  forCase: (caseId) => api.get(`/notes/case/${caseId}`).then((r) => r.data),
  create: (data) => api.post('/notes', data).then((r) => r.data),
  update: (id, data) => api.put(`/notes/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/notes/${id}`).then((r) => r.data),
};

export const notificationService = {
  list: () => api.get('/notifications').then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),
};

export const activityService = {
  list: (params) => api.get('/activities', { params }).then((r) => r.data),
  forCase: (caseId) => api.get(`/activities/case/${caseId}`).then((r) => r.data),
};

export const aiService = {
  status: () => api.get('/ai/status').then((r) => r.data),
  summarize: (documentId) => api.post('/ai/summarize-document', { documentId }).then((r) => r.data),
  analyze: (documentId) => api.post('/ai/analyze-document', { documentId }).then((r) => r.data),
  askCase: (caseId, question) => api.post('/ai/ask-case', { caseId, question }).then((r) => r.data),
  extract: (caseId, fields) => api.post('/ai/extract-information', { caseId, fields }).then((r) => r.data),
};

export const dashboardService = {
  admin: () => api.get('/dashboard/admin').then((r) => r.data),
  lawyer: () => api.get('/dashboard/lawyer').then((r) => r.data),
  staff: () => api.get('/dashboard/staff').then((r) => r.data),
  client: () => api.get('/dashboard/client').then((r) => r.data),
};
