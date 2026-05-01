//RUTAS DEL SISTEMA
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';

export const API_ENDPOINTS = {
    LOGIN: `${BASE_URL}/auth/login-movil`,
    LOGOUT: `${BASE_URL}/auth/logout-movil`,

    DASHBOARD: `${BASE_URL}/dashboard`,
    
    MOTIVACION: `${BASE_URL}/enviar-motivacion`,

    PERFIL: `${BASE_URL}/perfil`,
};