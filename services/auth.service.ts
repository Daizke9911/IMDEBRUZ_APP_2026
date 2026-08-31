import { api } from "./api";
import {
  LoginCredentials,
  AuthResponse,
  UserData,
  CambiarClavePayload,
} from "@/types";

export const AuthService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>(
      "/auth/login-movil",
      credentials,
    );
    return data;
  },
  forzarCambioClave: async (payload: CambiarClavePayload) => {
    const { data } = await api.post("/auth/forzar-cambio-clave", payload);
    return data;
  },
  logout: async (): Promise<void> => {
    await api.post("/logout");
  },
  getUser: async (): Promise<UserData> => {
    const { data } = await api.get<UserData>("/user");
    return data;
  },
};
