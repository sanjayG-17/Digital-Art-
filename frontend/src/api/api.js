import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const artworkApi = {
    getAll: () => api.get('/artworks'),
    getById: (id) => api.get(`/artworks/${id}`),
    search: (keyword) => api.get(`/artworks/search?keyword=${keyword}`),
    getByUser: (userId) => api.get(`/artworks/user/${userId}`),
    create: (data) => api.post('/artworks', data),
    update: (id, data) => api.put(`/artworks/${id}`, data),
    delete: (id) => api.delete(`/artworks/${id}`),
    like: (id) => api.post(`/artworks/${id}/like`),
    recordView: (id, userId) => api.post(`/artworks/${id}/view${userId ? `?userId=${userId}` : ''}`),
};

export const artistApi = {
    getAllProfiles: () => api.get('/artists/profiles'),
    getProfile: (userId) => api.get(`/artists/profile/${userId}`),
    search: (keyword) => api.get(`/artists/search?keyword=${keyword}`),
    createOrUpdateProfile: (data) => api.post('/artists/profile', data),
};

export const orderApi = {
    create: (data) => api.post('/orders', data),
    getAll: () => api.get('/orders'),
    getById: (id) => api.get(`/orders/${id}`),
    getByUser: (userId) => api.get(`/orders/user/${userId}`),
    getByStatus: (status) => api.get(`/orders/status/${status}`),
    updateStatus: (id, status) => api.patch(`/orders/${id}/status?status=${status}`),
};

export const paymentApi = {
    createOrder: (data) => api.post('/payment/create-order', data),
    verifyPayment: (data) => api.post('/payment/verify', data),
};

export const customRequestApi = {
    create: (data) => api.post('/custom-requests', data),
    getAll: () => api.get('/custom-requests'),
    getByArtist: (artistId) => api.get(`/custom-requests/artist/${artistId}`),
    getByUser: (userId) => api.get(`/custom-requests/user/${userId}`),
    getByStatus: (status) => api.get(`/custom-requests/status/${status}`),
    updateStatus: (id, status, reason) => api.patch(`/custom-requests/${id}/status?status=${status}${reason ? `&reason=${encodeURIComponent(reason)}` : ''}`),
};

export const artTypeApi = {
    getAll: () => api.get('/art-types'),
};

export const userApi = {
    getAll: () => api.get('/users'),
    getById: (id) => api.get(`/users/${id}`),
    update: (id, data) => api.put(`/users/${id}`, data),
    delete: (id) => api.delete(`/users/${id}`),
};

export const authApi = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
};

export const dashboardApi = {
    getArtist: (id) => api.get(`/dashboard/artist/${id}`),
    getUser: (id) => api.get(`/dashboard/user/${id}`),
};

export default api;
