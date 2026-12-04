import api from './api';

export const attendanceService = {
  startSession: async (data) => {
    const response = await api.post('/api/attendance/session/start', data);
    return response.data;
  },

  getSessionByToken: async (token) => {
    const response = await api.get(`/api/attendance/session/token/${token}`);
    return response.data;
  },

  recordAttendance: async (data) => {
    const response = await api.post('/api/attendance/record', data);
    return response.data;
  },

  closeSession: async (sessionId) => {
    const response = await api.put(`/api/attendance/session/${sessionId}/close`);
    return response.data;
  },

  getSessionAttendance: async (sessionId) => {
    const response = await api.get(`/api/attendance/session/${sessionId}/attendance`);
    return response.data;
  },

  getActiveSessions: async () => {
    const response = await api.get('/api/attendance/sessions/active');
    return response.data;
  },

  getSessionHistory: async (params) => {
    const response = await api.get('/api/attendance/sessions/history', { params });
    return response.data;
  },

  rotateSessionToken: async (sessionId) => {
    const response = await api.put('/api/attendance/session/rotate', { sessionId });
    return response.data;
  },
};
