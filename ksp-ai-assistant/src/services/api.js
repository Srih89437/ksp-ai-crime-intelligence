import axios from 'axios';

/**
 * Reusable Axios Instance for Zoho Catalyst AdvancedIO Backend APIs
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/server/ksp-datathon-2026-function';

const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 30000
});

// Intercept responses to extract payload data cleanly
apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || 'API request failed';
        console.error(`[API Error] ${error.config?.method?.toUpperCase()} ${error.config?.url}:`, errorMsg);
        return Promise.reject(new Error(errorMsg));
    }
);

export const apiService = {
    // Health & System
    getHealth: () => apiClient.get('/health'),

    // Dashboard Analytics API
    getDashboard: () => apiClient.get('/dashboard'),

    // FIR Management CRUD APIs
    getAllFIRs: () => apiClient.get('/firs'),
    getFIRById: (id) => apiClient.get(`/firs/${id}`),
    createFIR: (data) => apiClient.post('/firs', data),
    updateFIR: (id, data) => apiClient.put(`/firs/${id}`, data),
    deleteFIR: (id) => apiClient.delete(`/firs/${id}`),

    // Criminal Intelligence CRUD APIs
    getAllCriminals: () => apiClient.get('/criminals'),
    getCriminalById: (id) => apiClient.get(`/criminals/${id}`),
    createCriminal: (data) => apiClient.post('/criminals', data),
    updateCriminal: (id, data) => apiClient.put(`/criminals/${id}`, data),
    deleteCriminal: (id) => apiClient.delete(`/criminals/${id}`),

    // Criminal Network Linkage API
    getCrimeNetwork: () => apiClient.get('/network'),

    // Real AI Chatbot Intelligence API (POST /chat)
    sendChatMessage: (data) => apiClient.post('/chat', data)
};

export default apiService;
