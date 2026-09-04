import { api } from "./api";

export interface ClubData {
  id: number;
  nombre_escuela: string;
  identificador_legal?: string | null;
  descripcion?: string | null;
  direccion?: string | null;
  telefono_contacto?: string | null;
  correo_contacto?: string | null;
  logo_url?: string | null;
  instalacion?: {
    id: number;
    nombre_instalacion: string;
    direccion?: string;
    comunidad?: {
      comunidad: string;
      parroquia?: { parroquia: string };
    };
  } | null;
  disciplinas?: { id: number; nombre_disciplina: string }[];
  entrenadores?: {
    id: number;
    persona?: { nombre: string; apellido: string };
    pivot?: { rol?: string };
  }[];
  atletas_count?: number;
  academias_count?: number;
}

export interface AtletaClubItem {
  id: number;
  persona_id?: number;
  edad?: number;
  persona: {
    id: number;
    nombre: string;
    apellido: string;
    cedula?: string | null;
    foto_perfil?: string | null;
  };
  disciplinas: { id: number; nombre_disciplina: string }[];
}

export interface AtletaDisponibleItem {
  id: number; // persona_id
  nombre: string;
  apellido: string;
  cedula?: string | null;
  foto_perfil?: string | null;
  atleta?: {
    id: number;
    disciplinas?: { id: number; nombre_disciplina: string }[];
  };
}

export const ClubApiService = {
  obtenerMiClub: async (): Promise<ClubData | null> => {
    try {
      const res = await api.get("/registro/escuelas-clubes/mi-club");
      return res.data?.data ?? null;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  obtenerAtletas: async (
    clubId: number,
    params?: { search_atleta?: string },
  ): Promise<AtletaClubItem[]> => {
    const res = await api.get(`/registro/escuelas-clubes/${clubId}/atletas`, {
      params,
    });
    return res.data?.data || [];
  },

  obtenerAtletasDisponibles: async (
    clubId: number,
    search?: string,
  ): Promise<AtletaDisponibleItem[]> => {
    const res = await api.get(
      `/registro/escuelas-clubes/${clubId}/atletas-disponibles`,
      { params: { search } },
    );
    const items = res.data?.data?.data || res.data?.data || res.data || [];
    return Array.isArray(items) ? items : [];
  },

  vincularAtleta: async (clubId: number, atletaId: number) => {
    const res = await api.post(`/registro/escuelas-clubes/${clubId}/atletas`, {
      atleta_id: atletaId,
    });
    return res.data;
  },

  desvincularAtleta: async (clubId: number, atletaId: number) => {
    const res = await api.delete(
      `/registro/escuelas-clubes/${clubId}/atletas/${atletaId}`,
    );
    return res.data;
  },
};
