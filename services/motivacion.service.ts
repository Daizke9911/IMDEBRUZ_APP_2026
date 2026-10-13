import { api } from "./api";

export interface EnviarMotivacionPayload {
  persona_id?: number;
  nivel_animo: number;
  nivel_id?: number;
  nivel_label?: string;
  comentario?: string;
}

export interface EstadisticasParams {
  persona_id?: number;
}

export const MotivacionService = {
  enviarMotivacion: async (payload: EnviarMotivacionPayload) => {
    const { data } = await api.post("/enviar-motivacion", payload);
    return data;
  },
  fraseAleatoria: async () => {
    const { data } = await api.get("/frase-aleatoria");
    return data;
  },
  obtenerFrases: async () => {
    const { data } = await api.get("/frases-motivacionales");
    return data;
  },
  getEstadisticasAtleta: async (payload: EstadisticasParams) => {
    const { data } = await api.get("/motivacion/atleta/estadisticas", {
      params: payload,
    });
    return data;
  },
  getLogros: async () => {
    const { data } = await api.get("/motivacion/logros");
    return data;
  },
  getRankingAtletas: async () => {
    const { data } = await api.get("/motivacion/ranking/atletas");
    return data;
  },
};
