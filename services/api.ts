import axios from "axios"; //Es un cliente HTTP para conectar tu app móvil con el backend de Laravel
import * as SecureStore from "expo-secure-store"; //Es un sistema de almacenamiento local cifrado que guarda datos clave-valor de forma segura en el hardware del teléfono

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "http://192.168.2.5:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Interceptor para inyectar token Sanctum
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("userToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
