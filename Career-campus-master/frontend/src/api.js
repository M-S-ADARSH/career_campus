import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Create axios instance
const apiClient = axios.create({
    baseURL: API_URL,
});

// Add auth interceptor
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const api = {
    login: async (email, password) => {
        const formData = new FormData();
        formData.append('username', email); // OAuth2 expects 'username'
        formData.append('password', password);
        const response = await apiClient.post('/auth/login', formData);
        return response.data;
    },

    register: async (email, password) => {
        const response = await apiClient.post('/auth/register', { email, password });
        return response.data;
    },

    analyze: async (resumeData, jdText, isText = false) => {
        const formData = new FormData();
        if (isText) {
            formData.append('resume_text_input', resumeData);
        } else {
            formData.append('file', resumeData);
        }
        formData.append('jd_text', jdText);

        const response = await apiClient.post('/analyze', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    chat: async (query, sessionId) => {
        const formData = new FormData();
        formData.append('query', query);
        formData.append('session_id', sessionId);

        const response = await apiClient.post('/chat', formData);
        return response.data;
    },

    generateInterview: async (resumeText, jdText) => {
        const response = await apiClient.post('/interview', {
            resume_text: resumeText,
            jd_text: jdText
        });
        return response.data;
    },

    getHistory: async () => {
        const response = await apiClient.get('/history');
        return response.data;
    },

    getMe: async () => {
        const response = await apiClient.get('/auth/me');
        return response.data;
    }
};
