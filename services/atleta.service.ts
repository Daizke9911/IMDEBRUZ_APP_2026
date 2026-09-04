import { api } from "./api";

export interface NacionalidadItem {
  id: number;
  nombre_nacionalidad: string;
  descripcion?: string;
}

export interface PrefijoItem {
  id: number;
  nombre_operadora: string;
  codigo_operadora: string;
}

export interface GeneroItem {
  id: number;
  nombre_genero: string;
  descripcion?: string;
}

export interface ComunidadItem {
  id: number;
  comunidad: string;
  parroquia?: {
    id: number;
    parroquia: string;
  };
}

export interface DisciplinaItem {
  id: number;
  nombre_disciplina: string;
}

export interface CatalogosAtletaData {
  nacionalidades: NacionalidadItem[];
  prefijos: PrefijoItem[];
  generos: GeneroItem[];
  comunidades: ComunidadItem[];
  disciplinas: DisciplinaItem[];
}

export interface FamiliarFormItem {
  nacionalidad_id: number;
  cedula: string;
  nombre: string;
  apellido: string;
  parentesco: string;
  prefijo_id: number;
  telefono: string;
  profesion_oficio?: string;
  es_representante_legal: boolean;
}

export interface DisciplinaAtleta {
  id: number;
  nombre_disciplina: string;
}

export interface MorfologicoAtleta {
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

export interface RepresentanteAtleta {
  id: number;
  profesion_oficio?: string | null;
  pivot?: {
    parentesco: string;
    es_representante_legal: boolean;
  };
  persona: {
    id: number;
    nombre: string;
    apellido: string;
    cedula?: string | null;
    nacionalidad_id?: number | null;
    telefono?: any;
  };
}

export interface AtletaItem {
  id: number;
  nombre: string;
  apellido: string;
  cedula?: string | null;
  fecha_nacimiento?: string | null;
  edad: number;
  es_mayor_12: boolean;
  foto_perfil?: string | null;
  telefono_movil?: string | null;
  correo?: string | null;
  direccion?: string | null;
  nacionalidad_id?: number | null;
  genero_id?: number | null;
  comunidad_id?: number | null;
  telefono?: any;
  nacionalidad?: { id: number; nombre_nacionalidad: string };
  genero?: { id: number; descripcion?: string };
  comunidad?: { id: number; comunidad: string };
  atleta?: {
    id: number;
    observaciones?: string | null;
    disciplinas: DisciplinaAtleta[];
    morfologico?: MorfologicoAtleta | null;
    representantes?: RepresentanteAtleta[];
  };
}

export interface AtletasPaginados {
  data: AtletaItem[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export interface AtletaPayload {
  nacionalidad_id: number | string;
  cedula?: string | null;
  nombre: string;
  apellido: string;
  fecha_nacimiento: string;
  genero_id?: number | null;
  prefijo_id?: number | null;
  telefono?: string | null;
  correo?: string | null;
  comunidad_id?: number | null;
  direccion?: string | null;
  disciplinas_atleta: number[];
  observaciones?: string | null;
  tipo_sangre?: string | null;
  lateralidad?: string | null;
  talla_zapato?: string | null;
  talla_franela?: string | null;
  talla_short?: string | null;
  talla_mono?: string | null;
  talla_chaqueta?: string | null;
  alergico_medicamentos?: boolean;
  especificacion_alergia?: string | null;
  representantes_atleta?: {
    nacionalidad_id?: number;
    cedula?: string | null;
    nombre: string;
    apellido: string;
    parentesco: string;
    prefijo_id?: number | null;
    telefono?: string | null;
    profesion_oficio?: string | null;
    es_representante_legal?: boolean;
  }[];
}

export const AtletaApiService = {
  listar: async (params?: {
    search?: string;
    page?: number;
    perPage?: number;
  }): Promise<AtletasPaginados> => {
    const res = await api.get("/personas/atletas", { params });
    return res.data;
  },

  obtener: async (id: number): Promise<AtletaItem> => {
    const res = await api.get(`/personas/atletas/${id}`);
    return res.data;
  },

  obtenerCatalogos: async (): Promise<CatalogosAtletaData> => {
    const res = await api.get("/personas/atletas/catalogos");
    return res.data?.data;
  },

  crear: async (payload: AtletaPayload): Promise<any> => {
    const res = await api.post("/personas/atletas", payload);
    return res.data;
  },

  actualizar: async (id: number, payload: AtletaPayload): Promise<any> => {
    const res = await api.put(`/personas/atletas/${id}`, payload);
    return res.data;
  },

  eliminar: async (id: number): Promise<any> => {
    const res = await api.delete(`/personas/atletas/${id}`);
    return res.data;
  },
};
