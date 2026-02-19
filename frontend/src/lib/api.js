import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Configure interceptors if needed
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Handle global errors here
    return Promise.reject(error);
  }
);

export default api;
