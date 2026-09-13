import { api } from "./api";

export interface FotoFilePayload {
  uri: string;
  name: string;
  type: string;
}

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

export interface InstitucionEducativaItem {
  id: number;
  nombre_escuela: string;
}

export interface CatalogosAtletaData {
  nacionalidades: NacionalidadItem[];
  prefijos: PrefijoItem[];
  generos: GeneroItem[];
  comunidades: ComunidadItem[];
  disciplinas: DisciplinaItem[];
  instituciones_educativas?: InstitucionEducativaItem[];
  disciplina_entrenador_id?: number | null;
}

export interface FamiliarFormItem {
  personaId?: number | null;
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
  club_vinculado?: { id: number; nombre: string } | null;
  nacionalidad?: { id: number; nombre_nacionalidad: string };
  genero?: { id: number; descripcion?: string };
  comunidad?: { id: number; comunidad: string };
  atleta?: {
    id: number;
    observaciones?: string | null;
    disciplinas: DisciplinaAtleta[];
    morfologico?: MorfologicoAtleta | null;
    representantes?: RepresentanteAtleta[];
    academia?: {
      id: number;
      nivel_academico?: string | null;
      institucion_id?: number | null;
      grado?: string | null;
      turno?: string | null;
      institucion?: {
        id: number;
        nombre_escuela: string;
      };
    } | null;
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
  persona_id?: number | null;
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
  foto_perfil?: FotoFilePayload | null;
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
  omitir_academia?: boolean;
  nivel_academico?: string | null;
  institucion_id?: number | null;
  grado?: string | null;
  turno?: string | null;
}

function convertirAFormData(
  payload: AtletaPayload,
  isUpdate = false,
): FormData {
  const fd = new FormData();

  if (isUpdate) {
    fd.append("_method", "PUT");
  }

  Object.entries(payload).forEach(([key, val]) => {
    if (val === null || val === undefined) return;

    if (key === "foto_perfil" && typeof val === "object" && (val as any).uri) {
      fd.append("foto_perfil", {
        uri: (val as any).uri,
        name: (val as any).name || `foto_${Date.now()}.jpg`,
        type: (val as any).type || "image/jpeg",
      } as any);
      return;
    }

    if (key === "disciplinas_atleta" && Array.isArray(val)) {
      val.forEach((id, idx) => {
        fd.append(`disciplinas_atleta[${idx}]`, String(id));
      });
      return;
    }

    if (key === "representantes_atleta" && Array.isArray(val)) {
      val.forEach((rep, idx) => {
        Object.entries(rep).forEach(([repKey, repVal]) => {
          if (repVal !== null && repVal !== undefined) {
            fd.append(
              `representantes_atleta[${idx}][${repKey}]`,
              typeof repVal === "boolean"
                ? repVal
                  ? "1"
                  : "0"
                : String(repVal),
            );
          }
        });
      });
      return;
    }

    if (typeof val === "boolean") {
      fd.append(key, val ? "1" : "0");
      return;
    }

    fd.append(key, String(val));
  });

  return fd;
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

  eliminar: async (id: number, removerClub: boolean = false): Promise<any> => {
    const res = await api.delete(`/personas/atletas/${id}`, {
      params: { remover_club: removerClub ? 1 : 0 },
    });
    return res.data;
  },

  verificarCedula: async (
    cedula: string,
    esFamiliar: boolean = false,
  ): Promise<{
    existe: boolean;
    es_atleta?: boolean;
    message: string;
    persona?: any;
  }> => {
    const res = await api.post("/personas/atletas/verificar-cedula", {
      cedula,
      es_familiar: esFamiliar,
    });
    return res.data;
  },
};
