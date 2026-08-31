import { api } from "./api";

export interface BuscarPreguntaResponse {
  success: boolean;
  pregunta_id: number;
  pregunta: string;
}

export interface VerificarRespuestaResponse {
  success: boolean;
  token: string;
  email: string;
  message: string;
}

export interface ResetPasswordData {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export const RecuperarService = {
  buscarPregunta: async (cedula: string): Promise<BuscarPreguntaResponse> => {
    const { data } = await api.post("/auth/recuperar/buscar-pregunta", {
      cedula,
    });
    return data;
  },

  verificarRespuesta: async (
    pregunta_id: number,
    respuesta: string,
  ): Promise<VerificarRespuestaResponse> => {
    const { data } = await api.post("/auth/recuperar/verificar-respuesta", {
      pregunta_id,
      respuesta,
    });
    return data;
  },

  restablecerClave: async (
    payload: ResetPasswordData,
  ): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.post(
      "/auth/recuperar/restablecer-clave",
      payload,
    );
    return data;
  },
};
