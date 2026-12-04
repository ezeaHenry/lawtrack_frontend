import api from './api';

export const studentService = {
  activateAccount: async (data) => {
    const response = await api.post('/api/students/activate', data);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/api/students/profile');
    return response.data;
  },

  getCourses: async () => {
    const response = await api.get('/api/students/courses');
    return response.data;
  },

  getAttendanceHistory: async (params) => {
    const response = await api.get('/api/students/attendance', { params });
    return response.data;
  },

  getAttendanceStats: async () => {
    const response = await api.get('/api/students/attendance/stats');
    return response.data;
  },
};
