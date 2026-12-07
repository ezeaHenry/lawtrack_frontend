import api from './api';

export const lecturerService = {
  getProfile: async () => {
    const response = await api.get('/api/lecturers/profile');
    return response.data;
  },

  getAssignedCourses: async () => {
    const response = await api.get('/api/lecturers/courses');
    return response.data;
  },

  getCourseStudents: async (courseId) => {
    const response = await api.get(`/api/lecturers/courses/${courseId}/students`);
    return response.data;
  },

  registerStudent: async (data) => {
    const response = await api.post('/api/lecturers/students', data);
    return response.data;
  },

  getStudents: async () => {
    const response = await api.get('/api/lecturers/students');
    return response.data;
  },

  updateStudent: async (studentId, data) => {
    const response = await api.put(`/api/lecturers/students/${studentId}`, data);
    return response.data;
  },

  updateStudentStatus: async (studentId, accountStatus) => {
    const response = await api.put(`/api/lecturers/students/${studentId}/status`, { accountStatus });
    return response.data;
  },

  getAcademicOptions: async () => {
    const response = await api.get('/api/lecturers/academic-options');
    return response.data;
  },
};
