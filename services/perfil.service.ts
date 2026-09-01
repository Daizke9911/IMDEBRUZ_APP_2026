import { api } from "./api";

export interface TelefonoInfo {
  prefijo_id?: number | null;
  prefijo?: string | null;
  numero?: string | null;
  completo?: string | null;
}

export interface AtletaInfo {
  id: number;
  observaciones?: string | null;
  disciplinas: string[];
  clubes: string[];
  entrenadores: string[];
}

export interface EntrenadorInfo {
  id: number;
  experiencia_anios?: number | null;
  fecha_ingreso?: string | null;
  certificaciones?: string | null;
  disciplina: string;
  sedes: string[];
}

export interface PerfilData {
  id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  cedula_completa: string;
  correo: string;
  direccion?: string | null;
  fecha_nacimiento?: string | null;
  genero?: string | null;
  comunidad?: string | null;
  parroquia?: string | null;
  foto_perfil?: string | null;
  foto_perfil_url?: string | null;
  telefono: TelefonoInfo;
  roles: string[];
  es_atleta: boolean;
  es_entrenador: boolean;
  atleta?: AtletaInfo | null;
  entrenador?: EntrenadorInfo | null;
}

export interface PrefijoOption {
  id: number;
  prefijo: string;
  operadora?: string;
}

export interface PerfilResponse {
  success: boolean;
  data: PerfilData;
  prefijos_disponibles: PrefijoOption[];
}

export const PerfilService = {
  getPerfil: async (): Promise<PerfilResponse> => {
    const { data } = await api.get("/perfil");
    return data;
  },

  updatePerfil: async (
    formData: FormData,
  ): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.post("/perfil", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  },
};
