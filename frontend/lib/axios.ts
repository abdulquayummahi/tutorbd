import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Add a response interceptor
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      // If the backend says the user is unauthorized, redirect to login
      if (error.response && error.response.status === 401) {
        if (typeof window !== 'undefined') {
          window.location.href = '/login?session_expired=true';
        }
      }
      return Promise.reject(error);
    }
);

export default apiClient;