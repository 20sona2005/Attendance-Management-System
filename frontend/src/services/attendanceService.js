import api from './api';

export const markAttendance = async (date, records) => {
  const { data } = await api.post('/attendance', { date, records });
  return data;
};

export const getAttendance = async (date) => {
  const params = date ? { date } : {};
  const { data } = await api.get('/attendance', { params });
  return data;
};

export const getStudentAttendance = async (studentId) => {
  const { data } = await api.get(`/attendance/student/${studentId}`);
  return data;
};
