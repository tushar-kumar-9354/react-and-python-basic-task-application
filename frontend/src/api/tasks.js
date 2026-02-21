


const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here
    // const token = localStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || 'An error occurred';
    toast.error(message);
    return Promise.reject(error);
  }
);

export const taskApi = {
  // Get all tasks with filters
  getTasks: async (params = {}) => {
    const response = await api.get('/tasks', { params });
    return response.data;
  },

  // Get single task
  getTask: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  // Create task
  createTask: async (taskData) => {
    const response = await api.post('/tasks', taskData);
    toast.success('Task created successfully!');
    return response.data;
  },

  // Update task
  updateTask: async (id, taskData) => {
    const response = await api.put(`/tasks/${id}`, taskData);
    toast.success('Task updated successfully!');
    return response.data;
  },

  // Delete task
  deleteTask: async (id, permanent = false) => {
    const response = await api.delete(`/tasks/${id}`, { params: { permanent } });
    toast.success(response.data.message);
    return response.data;
  },

  // Restore task
  restoreTask: async (id) => {
    const response = await api.post(`/tasks/${id}/restore`);
    toast.success('Task restored successfully!');
    return response.data;
  },
};