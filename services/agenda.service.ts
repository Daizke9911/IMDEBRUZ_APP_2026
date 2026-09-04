import { api } from "./api";

export interface Nomenclatura {
  id: number;
  nombre: string;
  color_hex: string;
  descripcion?: string;
}

export interface Disciplina {
  id: number;
  nombre: string;
}

export interface SubActividad {
  id: number;
  titulo: string;
  fecha_inicio: string;
  fecha_fin: string;
  descripcion?: string;
}

export interface Actividad {
  id: number;
  titulo: string;
  descripcion?: string;
  fecha_inicio: string;
  fecha_fin: string;
  lugar?: string;
  requiere_asistencia: boolean;
  nomenclatura?: Nomenclatura;
  disciplinas?: Disciplina[];
  sub_actividades?: SubActividad[];
}

export interface AgendaAnual {
  id: number;
  anio: number;
  estatus: "Borrador" | "Reformulación" | "Publicada";
  actividades_count?: number;
}

export interface CalendarioData {
  agenda: AgendaAnual;
  actividades: Actividad[];
  actividadesPorDia: Record<
    string,
    { id: number; titulo: string; color: string }[]
  >;
}

export interface DetalleActividadData {
  actividad: Actividad;
  estadoAsistencia: "Programado" | "Abierto" | "Cerrado";
  totalExternos: number;
  totalAtletasPresentes: number;
  porcentajeGlobal: number;
}

export interface AtletaAsistenciaForm {
  atleta_id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  foto_perfil_url?: string | null;
  estatus: "Presente" | "Ausente" | "Justificado";
  nota_justificacion?: string | null;
}

export interface FormularioAsistenciaData {
  actividad: {
    id: number;
    titulo: string;
    fecha_inicio: string;
    fecha_fin: string;
    estadoAsistencia: "Programado" | "Abierto" | "Cerrado";
  };
  entrenador: {
    id: number;
    nombre: string;
    disciplina: string;
  };
  ya_registrado: boolean;
  cantidad_externos: number;
  atletas: AtletaAsistenciaForm[];
}

export interface GuardarAsistenciaPayload {
  cantidad_externos: number;
  atletas: {
    atleta_id: number;
    estatus: "Presente" | "Ausente" | "Justificado";
    nota_justificacion?: string | null;
  }[];
}

export interface ResumenEstadisticasEntrenador {
  total_eventos_convocados: number;
  eventos_asistidos: number;
  cumplimiento_entrenador: number;
  total_atletas_nomina: number;
  tasa_asistencia_global: number;
  total_comunidad_externa: number;
}

export interface AtletaEstadistica {
  atleta_id: number;
  nombre: string;
  cedula: string;
  foto_perfil_url?: string | null;
  presentes: number;
  ausentes: number;
  justificados: number;
  total_eventos: number;
  porcentaje: number;
  ultima_nota?: string | null;
}

export interface AsistenciaMesData {
  mes_numero: number;
  mes: string;
  presentes: number;
  total: number;
  porcentaje: number;
}

export interface EstadisticasEntrenadorData {
  agenda: { id: number; anio: number };
  entrenador: { id: number; disciplina: string };
  resumen: ResumenEstadisticasEntrenador;
  top_atletas: AtletaEstadistica[];
  alertas_inasistencia: AtletaEstadistica[];
  asistencia_mensual: AsistenciaMesData[];
}

export const AgendaService = {
  // Obtiene listado general de agendas
  getAgendas: async () => {
    const response = await api.get("/agenda-deportiva/agenda-anual");
    return response.data;
  },

  // Obtiene la agenda vigente (primer registro de 'formuladas' / Publicada)
  getAgendaVigente: async (): Promise<AgendaAnual | null> => {
    const response = await api.get("/agenda-deportiva/agenda-anual");
    const formuladas = response.data?.data?.formuladas?.data || [];
    const anioActual = new Date().getFullYear();

    const vigente =
      formuladas.find((a: AgendaAnual) => a.anio === anioActual) ||
      formuladas[0] ||
      null;

    return vigente;
  },

  // Calendario completo de actividades de una agenda
  getCalendario: async (agendaId: number): Promise<CalendarioData> => {
    const response = await api.get(
      `/agenda-deportiva/agenda-anual/${agendaId}/calendario`,
    );
    return response.data?.data;
  },

  // Desglose técnico de una actividad
  getDetalleActividad: async (
    actividadId: number,
  ): Promise<DetalleActividadData> => {
    const response = await api.get(
      `/agenda-deportiva/agenda-anual/actividades/${actividadId}`,
    );
    return response.data?.data;
  },

  getFormularioAsistencia: async (
    actividadId: number,
  ): Promise<FormularioAsistenciaData> => {
    const response = await api.get(
      `/agenda-deportiva/actividades/${actividadId}/asistencia-formulario`,
    );
    return response.data?.data;
  },

  guardarAsistencia: async (
    actividadId: number,
    data: GuardarAsistenciaPayload,
  ) => {
    const response = await api.post(
      `/agenda-deportiva/actividades/${actividadId}/asistencia`,
      data,
    );
    return response.data;
  },

  getEstadisticasEntrenador: async (): Promise<EstadisticasEntrenadorData> => {
    const response = await api.get("/agenda-deportiva/entrenador/estadisticas");
    return response.data?.data;
  },
};
