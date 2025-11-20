import axios from 'axios';

const API_URL = 'http://localhost:5000';

const instance = axios.create({
  baseURL: API_URL,
});

let authToken = null;

// Initialize auth token from localStorage on first load so refresh keeps user logged in
if (typeof window !== 'undefined') {
  const saved = window.localStorage.getItem('auth');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.token) {
        authToken = parsed.token;
      }
    } catch (e) {
      // ignore parse errors
    }
  }
}

instance.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

export const api = {
  setToken: (token) => {
    authToken = token;
  },
  loginWithGoogle: (accessToken) => instance.post('/auth/google', { accessToken }),
  getPosts: () => instance.get('/posts'),
  createPost: (formData) =>
    instance.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updatePost: (id, formData) =>
    instance.put(`/posts/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deletePost: (id) => instance.delete(`/posts/${id}`),

  getFriendStatus: (userA, userB) =>
    instance.get('/friends/status', { params: { userA, userB } }),
  sendFriendRequest: (toUserId) => instance.post('/friends/request', { toUserId }),
  acceptFriendRequest: (fromUserId) => instance.post('/friends/accept', { fromUserId }),
  rejectFriendRequest: (fromUserId) => instance.post('/friends/reject', { fromUserId }),

  getNotifications: () => instance.get('/notifications'),
  markNotificationsRead: (ids) => instance.post('/notifications/mark-read', { ids }),

  getMessages: (friendId) => instance.get(`/chat/${friendId}/messages`),
  sendMessage: (friendId, text) => instance.post(`/chat/${friendId}/message`, { text }),
};
