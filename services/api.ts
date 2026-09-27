import axios from "axios";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "http://192.168.2.5:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-App-Platform": "ReactNativeApp",
  },
  timeout: 60000,
});

// Métodos universales para gestionar el token en Web (localStorage) y Móvil (SecureStore)
export const getToken = async (): Promise<string | null> => {
  if (Platform.OS === "web") {
    return typeof window !== "undefined"
      ? localStorage.getItem("userToken")
      : null;
  }
  return await SecureStore.getItemAsync("userToken");
};

export const setToken = async (token: string): Promise<void> => {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      localStorage.setItem("userToken", token);
    }
  } else {
    await SecureStore.setItemAsync("userToken", token);
  }
};

export const removeToken = async (): Promise<void> => {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      localStorage.removeItem("userToken");
    }
  } else {
    await SecureStore.deleteItemAsync("userToken");
  }
};

// Interceptor para inyectar el token Sanctum
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
