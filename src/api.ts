import axios from 'axios';

// Create an Axios instance using relative API paths so it handles any deployment host
const api = axios.create({
  baseURL: '',
});

// Auto-inject JWT Bearer Token from localStorage if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('stms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: async (credentials: { email: string; password: String }) => {
    const res = await api.post('/api/auth/login', credentials);
    return res.data;
  },
  register: async (studentData: any) => {
    const res = await api.post('/api/auth/register', studentData);
    return res.data;
  },
};

export const taskAPI = {
  getAll: async (filters: {
    status?: string;
    priority?: string;
    category?: string;
    search?: string;
    sortBy?: string;
  } = {}) => {
    const res = await api.get('/api/tasks', { params: filters });
    return res.data;
  },
  create: async (taskData: {
    title: string;
    description?: string;
    priority: 'Low' | 'Medium' | 'High';
    category: 'Assignment' | 'Project' | 'Exam' | 'Personal';
    dueDate: string;
  }) => {
    const res = await api.post('/api/tasks', taskData);
    return res.data;
  },
  update: async (id: string, updateData: any) => {
    const res = await api.put(`/api/tasks/${id}`, updateData);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/api/tasks/${id}`);
    return res.data;
  },
};

export const profileAPI = {
  get: async () => {
    const res = await api.get('/api/profile');
    return res.data;
  },
  update: async (updateData: {
    name?: string;
    department?: string;
    year?: string;
    phone?: string;
    profileImage?: string;
  }) => {
    const res = await api.put('/api/profile', updateData);
    return res.data;
  },
};

export const adminAPI = {
  getStudents: async () => {
    const res = await api.get('/api/admin/students');
    return res.data;
  },
  deleteStudent: async (id: string) => {
    const res = await api.delete(`/api/admin/students/${id}`);
    return res.data;
  },
  getTasks: async () => {
    const res = await api.get('/api/admin/tasks');
    return res.data;
  },
  getAnalytics: async () => {
    const res = await api.get('/api/admin/analytics');
    return res.data;
  },
};

export default api;
