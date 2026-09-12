import { api } from "./api";

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    current_page: number;
    data: T[];
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface Logro {
  id: number;
  tipo_logro: "individual" | "club";
  titulo: string;
  fecha_obtencion: string;
  descripcion?: string;
  nivel: {
    id: number;
    nombre: string;
    color_hex: string;
  };
  posicion: {
    id: number;
    nombre: string;
    peso_estadistico: number;
  };
  disciplina?: {
    id: number;
    nombre_disciplina: string;
  };
  actividad?: {
    id: number;
    titulo: string;
    fecha_inicio: string;
    fecha_fin: string;
    agendaAnual: { id: number; anio: string };
  };
  escuelaClub?: {
    id: number;
    nombre_escuela: string;
    logo_url?: string;
  };
  atletas?: {
    id: number;
    persona: {
      nombre: string;
      apellido: string;
      cedula: string;
      foto_perfil?: string;
    };
  }[];
}

export const logrosService = {
  getPersonales: async (page = 1, search = "") => {
    const response = await api.get<PaginatedResponse<Logro>>(
      "/motivacion/logros-entrenador/personales",
      {
        params: { page, search },
      },
    );
    return response.data;
  },

  getClub: async (page = 1, search = "") => {
    const response = await api.get<PaginatedResponse<Logro>>(
      "/motivacion/logros-entrenador/club",
      {
        params: { page, search },
      },
    );
    return response.data;
  },

  getAtletas: async (page = 1, search = "") => {
    const response = await api.get<PaginatedResponse<Logro>>(
      "/motivacion/logros-entrenador/atletas",
      {
        params: { page, search },
      },
    );
    return response.data;
  },

  getDetalle: async (id: number) => {
    const response = await api.get<{ success: boolean; data: Logro }>(
      `/motivacion/logros-entrenador/${id}`,
    );
    return response.data.data;
  },

  getMisLogros: async (page = 1, search = "") => {
    const response = await api.get<PaginatedResponse<Logro>>(
      "/logro/mis-logros",
      {
        params: { page, search },
      },
    );
    return response.data;
  },
};
