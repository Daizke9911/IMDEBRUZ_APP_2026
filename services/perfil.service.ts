import { api } from "./api";

export interface TelefonoInfo {
  prefijo_id?: number | null;
  prefijo?: string | null;
  numero?: string | null;
  completo?: string | null;
}

export interface AcademiaInfo {
  institucion?: string | null;
  nivel_academico?: string | null;
  grado?: string | null;
  turno?: string | null;
}

export interface MorfologicoInfo {
  tipo_sangre?: string | null;
  lateralidad?: string | null;
  talla_zapato?: string | null;
  talla_mono?: string | null;
  talla_franela?: string | null;
  talla_short?: string | null;
  talla_chaqueta?: string | null;
  alergico_medicamentos?: boolean | null;
  especificacion_alergia?: string | null;
}

export interface FamiliarPerfilItem {
  id: number;
  nombre: string;
  cedula: string;
  parentesco: string;
  es_representante_legal: boolean;
  telefono: string;
  profesion_oficio?: string | null;
}

export interface AtletaInfo {
  id: number;
  observaciones?: string | null;
  disciplinas: string[];
  clubes: string[];
  entrenadores: string[];
  academia?: AcademiaInfo | null;
  morfologico?: MorfologicoInfo | null;
  representantes?: FamiliarPerfilItem[];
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
  nombre_nacionalidad?: string | null;
  cedula_completa: string;
  nacionalidad?: string | null;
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
