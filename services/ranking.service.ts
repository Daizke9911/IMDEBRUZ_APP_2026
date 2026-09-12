import { api } from "./api";

export interface RankingAtleta {
  id: number;
  persona: {
    nombre: string;
    apellido: string;
    cedula: string;
    foto_perfil?: string;
    nacionalidad?: {
      nombre_nacionalidad: string;
    };
  };
  total_logros: number;
  puntos_totales: number;
}

export interface RankingClub {
  id: number;
  nombre_escuela: string;
  identificador_legal?: string;
  logo_url?: string;
  total_logros: number;
  puntos_totales: number;
}

export interface PaginatedRanking<T> {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
}

export const rankingService = {
  // Años disponibles con logros
  getAnios: async () => {
    const response = await api.get<{ success: boolean; data: number[] }>(
      "/motivacion/ranking/anios",
    );
    return response.data.data;
  },

  // 1. Ranking Global de Atletas
  getAtletasGlobal: async (anio?: string | number, page = 1) => {
    const response = await api.get<{
      success: boolean;
      data: PaginatedRanking<RankingAtleta>;
    }>("/motivacion/ranking/atletas", { params: { anio, page } });
    return response.data.data;
  },

  // 2. Ranking de Mis Atletas a Cargo
  getMisAtletas: async (anio?: string | number, page = 1) => {
    const response = await api.get<{
      success: boolean;
      data: PaginatedRanking<RankingAtleta>;
    }>("/motivacion/ranking-entrenador/mis-atletas", {
      params: { anio, page },
    });
    return response.data.data;
  },

  // 3. Ranking Global de Clubes
  getClubesGlobal: async (anio?: string | number, page = 1) => {
    const response = await api.get<{
      success: boolean;
      data: PaginatedRanking<RankingClub>;
    }>("/motivacion/ranking/clubes", { params: { anio, page } });
    return response.data.data;
  },

  // 4. Ranking de Atletas del Club del Entrenador
  getAtletasClub: async (anio?: string | number, page = 1) => {
    const response = await api.get<{
      success: boolean;
      data: PaginatedRanking<RankingAtleta>;
    }>("/motivacion/ranking-entrenador/atletas-club", {
      params: { anio, page },
    });
    return response.data.data;
  },

  // 5. Ranking de compañeros (mismo entrenador)
  getAtletaCompaneros: async (anio?: string | number, page = 1) => {
    const response = await api.get<{
      success: boolean;
      data: PaginatedRanking<RankingAtleta>;
    }>("/motivacion/ranking-atleta/companeros", { params: { anio, page } });
    return response.data.data;
  },

  // 6. Ranking interno de su club
  getAtletaClub: async (anio?: string | number, page = 1) => {
    const response = await api.get<{
      success: boolean;
      data: PaginatedRanking<RankingAtleta>;
    }>("/motivacion/ranking-atleta/club", { params: { anio, page } });
    return response.data.data;
  },
};
