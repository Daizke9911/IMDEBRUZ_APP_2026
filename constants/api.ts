//RUTAS DEL SISTEMA
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export const API_ENDPOINTS = {
    LOGIN: `${BASE_URL}/login-movil`,
    LOGOUT: `${BASE_URL}/logout-movil`,

    DASHBOARD: `${BASE_URL}/dashboard`,

    PERFIL: `${BASE_URL}/perfil`,
};