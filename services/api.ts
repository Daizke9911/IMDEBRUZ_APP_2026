import axios from "axios";
import * as SecureStore from "expo-secure-store";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "http://192.168.2.5:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-App-Platform": "ReactNativeApp",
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
