import { api } from "./api";

export const entrenadorService = {
  /**
   * Obtiene el historial y las estadísticas de motivación 
   * de un atleta específico asignado al entrenador.
   */
  getEstadisticasAtletaEntrenador: async (atletaId: number | string) => {
    // Usamos el mismo endpoint o uno específico de entrenador en tu backend de Laravel
    const { data } = await api.get(`/motivacion/atleta/estadisticas`, {
      params: { persona_id: atletaId },
    });
    return data;
  },
};