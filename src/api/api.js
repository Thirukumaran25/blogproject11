import axios from 'axios';

// Base API instance with auth token header interceptor
const api = axios.create({
  baseURL: 'https://blogproject1-anaa.onrender.com/v1/api/',
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// On 401, drop stale token and retry once for public-safe requests
api.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    const { response, config } = error || {};
    if (response && response.status === 401 && !config?._retry401Once) {
      // Remove bad tokens
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      // Retry once without Authorization header
      const newConfig = { ...config, headers: { ...(config.headers || {}) } };
      delete newConfig.headers.Authorization;
      newConfig._retry401Once = true;
      try {
        return await api.request(newConfig);
      } catch (e) {
        // Fall through to original error
      }
    }
    return Promise.reject(error);
  }
);


export const getBlogPosts = () => api.get('blog_posts/');
export const createBlogPost = (postData) => api.post('blog_posts/', postData);
export const getBlogPost = (id) => api.get(`blog_posts/${id}/`);
export const updateBlogPost = (id, postData) => api.put(`blog_posts/${id}/`, postData);
export const deleteBlogPost = (id) => api.delete(`blog_posts/${id}/`);


export const getComments = (postId) => api.get(`blog_posts/${postId}/comments/`);
export const createComment = (postId, commentData) => api.post(`blog_posts/${postId}/comments/`, commentData);


export const loginUser = (credentials) => axios.post('https://blogproject1-anaa.onrender.com/api/token/', credentials);

export const registerUser = (userData) => axios.post('https://blogproject1-anaa.onrender.com/api/register/', userData); 

