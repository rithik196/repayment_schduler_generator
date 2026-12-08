import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api' });

export const createSchedule = () => api.post('/schedules');
export const addScheduleRow = (id, payload) => api.post(`/schedules/${id}/rows`, payload);
export const saveSchedule = (id) => api.post(`/schedules/${id}/save`);
export const getSchedule = (id) => api.get(`/schedules/${id}`);

export function errorMessage(error) {
  return error.response?.data?.message || 'Unable to complete the request. Please try again.';
}
