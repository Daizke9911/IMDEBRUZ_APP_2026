//RUTAS DEL SISTEMA
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.187.186.104/api/v1';

export const API_ENDPOINTS = {
    LOGIN: `${BASE_URL}/auth/login-movil`,
    LOGOUT: `${BASE_URL}/auth/logout-movil`,

    DASHBOARD: `${BASE_URL}/dashboard`,
    
    MOTIVACION: `${BASE_URL}/enviar-motivacion`,

    MOTIVACION_ESTADISTICAS: `${BASE_URL}/motivacion/atleta/estadisticas`,

    PERFIL: `${BASE_URL}/perfil`,
 
    

    FRASE_ALEATORIA: `${BASE_URL}/api/frase-aleatoria`,
};