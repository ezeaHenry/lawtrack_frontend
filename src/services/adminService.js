import api from './api';

export const adminService = {
  getDashboardStats: async () => {
    const response = await api.get('/api/admin/dashboard/stats');
    return response.data;
  },

  getDepartments: async () => {
    const response = await api.get('/api/admin/departments');
    return response.data;
  },

  createDepartment: async (data) => {
    const response = await api.post('/api/admin/departments', data);
    return response.data;
  },

  getAcademicLevels: async () => {
    const response = await api.get('/api/admin/academic-levels');
    return response.data;
  },

  createAcademicLevel: async (data) => {
    const response = await api.post('/api/admin/academic-levels', data);
    return response.data;
  },

  getAcademicSessions: async () => {
    const response = await api.get('/api/admin/academic-sessions');
    return response.data;
  },

  createAcademicSession: async (data) => {
    const response = await api.post('/api/admin/academic-sessions', data);
    return response.data;
  },

  getCourses: async (params) => {
    const response = await api.get('/api/admin/courses', { params });
    return response.data;
  },

  createCourse: async (data) => {
    const response = await api.post('/api/admin/courses', data);
    return response.data;
  },

  assignLecturerToCourse: async (data) => {
    const response = await api.post('/api/admin/courses/assign-lecturer', data);
    return response.data;
  },

  getStudents: async (params) => {
    const response = await api.get('/api/admin/students', { params });
    return response.data;
  },

  updateStudentStatus: async (studentId, data) => {
    const response = await api.put(`/api/admin/students/${studentId}/status`, data);
    return response.data;
  },

  getLecturers: async (params) => {
    const response = await api.get('/api/admin/lecturers', { params });
    return response.data;
  },

  getAuditLogs: async (params) => {
    const response = await api.get('/api/admin/audit-logs', { params });
    return response.data;
  },

  getManagementOverview: async () => {
    const response = await api.get('/api/admin/management/overview');
    return response.data;
  },

  getReportsAnalytics: async (params) => {
    const response = await api.get('/api/admin/reports/analytics', { params });
    return response.data;
  },

  createLecturer: async (data) => {
    const response = await api.post('/api/admin/lecturers', data);
    return response.data;
  },

  updateLecturerStatus: async (lecturerId, data) => {
    const response = await api.put(`/api/admin/lecturers/${lecturerId}/status`, data);
    return response.data;
  },

  updateDepartment: async (departmentId, data) => {
    const response = await api.put(`/api/admin/departments/${departmentId}`, data);
    return response.data;
  },

  updateCourse: async (courseId, data) => {
    const response = await api.put(`/api/admin/courses/${courseId}`, data);
    return response.data;
  },

  removeLecturerAssignment: async (courseId, lecturerId) => {
    const response = await api.delete(`/api/admin/courses/${courseId}/lecturers/${lecturerId}`);
    return response.data;
  },

  createStudent: async (data) => {
    const response = await api.post('/api/admin/students', data);
    return response.data;
  },

  importStudents: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/api/admin/students/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    return response.data;
  },
};
