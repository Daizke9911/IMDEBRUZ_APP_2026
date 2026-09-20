import { api } from "./api";

export interface EstadoPreguntasResponse {
  tiene_preguntas: boolean;
  pregunta_1: string;
  pregunta_2: string;
  pregunta_3: string;
}

export interface GuardarPreguntasPayload {
  pregunta_1: string;
  respuesta_1: string;
  pregunta_2: string;
  respuesta_2: string;
  pregunta_3: string;
  respuesta_3: string;
  password_actual: string;
}

export const SeguridadApiService = {
  verificarPasswordActual: async (
    password_actual: string,
  ): Promise<boolean> => {
    const res = await api.post("/seguridad/verificar-password", {
      password_actual,
    });
    return Boolean(res.data?.valida);
  },

  cambiarPassword: async (payload: {
    password_actual: string;
    password_nueva: string;
    password_nueva_confirmation: string;
  }) => {
    const res = await api.post("/seguridad/cambiar-password", payload);
    return res.data;
  },

  obtenerPreguntas: async (): Promise<EstadoPreguntasResponse> => {
    const res = await api.get("/seguridad/preguntas");
    return res.data?.data;
  },

  guardarPreguntas: async (payload: GuardarPreguntasPayload) => {
    const res = await api.post("/seguridad/preguntas", payload);
    return res.data;
  },
};
