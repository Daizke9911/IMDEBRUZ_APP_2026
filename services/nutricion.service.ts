import { api } from "./api";

export interface AtletaNutricionItem {
  id: number;
  persona_id: number;
  persona: {
    id: number;
    nombre: string;
    apellido: string;
    cedula?: string;
    foto_perfil?: string | null;
  };
}

export interface PlanNutricionalItem {
  id: number;
  titulo_plan: string;
  atleta_id: number;
  entrenador_id: number;
  tipo_dieta: string;
  calorias_objetivo: number;
  proteinas_g: number;
  grasas_g: number;
  carbohidratos_g: number;
  fecha_inicio: string;
  fecha_fin: string;
  observaciones?: string | null;
  activo: boolean;
}

export interface CumplimientoDia {
  dia: string;
  fecha: string;
  porcentaje: number;
  porcentaje_visual: number;
  estado:
    | "excelente"
    | "bueno"
    | "alerta"
    | "critico"
    | "en_progreso"
    | "sin_plan";
}

export interface EvaluacionAntropometricaItem {
  id: number;
  peso_kg: number;
  estatura_cm: number;
  porcentaje_grasa?: number | null;
  fecha_evaluacion: string;
}

export interface DashboardNutricionAtleta {
  atleta: AtletaNutricionItem;
  plan_activo: PlanNutricionalItem | null;
  planes_en_cola: PlanNutricionalItem[];
  historial_medidas: EvaluacionAntropometricaItem[];
  cumplimiento_semanal: CumplimientoDia[];
}

export interface CrearPlanPayload {
  titulo_plan: string;
  atleta_id: number;
  entrenador_id: number;
  tipo_dieta: string;
  calorias_diarias: number;
  fecha_inicio: string;
  fecha_fin: string;
  observaciones?: string;
}

export const NutricionApiService = {
  obtenerAtletas: async (search = ""): Promise<AtletaNutricionItem[]> => {
    const res = await api.get("/nucleo-nutricional/atletas", {
      params: { search },
    });
    return res.data?.data || [];
  },

  obtenerDashboardAtleta: async (
    atletaId: number,
  ): Promise<DashboardNutricionAtleta | null> => {
    const res = await api.get(
      `/nucleo-nutricional/atletas/${atletaId}/dashboard`,
    );
    return res.data?.data || null;
  },

  obtenerPlanesPasados: async (
    atletaId: number,
  ): Promise<PlanNutricionalItem[]> => {
    const res = await api.get(
      `/nucleo-nutricional/atletas/${atletaId}/planes-pasados`,
    );
    return res.data?.data || [];
  },

  crearPlan: async (
    payload: CrearPlanPayload,
  ): Promise<PlanNutricionalItem> => {
    const res = await api.post("/nucleo-nutricional/planes", payload);
    return res.data?.data;
  },

  eliminarPlan: async (planId: number): Promise<void> => {
    await api.delete(`/nucleo-nutricional/planes/${planId}`);
  },

  obtenerEntrenadorActualId: async (): Promise<number> => {
    const res = await api.get("/user");
    const user = res.data?.usuario;
    return user?.persona?.entrenador?.id || user?.id || 1;
  },

  guardarEvaluacion: async (payload: {
    atleta_id: number;
    peso_kg: number;
    estatura_cm: number;
    fecha_evaluacion: string;
    pliegue_tricipital?: number;
    pliegue_subescapular?: number;
    pliegue_supraespinal?: number;
    pliegue_abdominal?: number;
  }) => {
    const res = await api.post("/nucleo-nutricional/evaluaciones", payload);
    return res.data;
  },

  eliminarEvaluacion: async (evaluacionId: number) => {
    await api.delete(`/nucleo-nutricional/evaluaciones/${evaluacionId}`);
  },

  obtenerUrlReportePdf: (atletaId: number): string => {
    const base = api.defaults.baseURL || "";
    return `${base}/nucleo-nutricional/atletas/${atletaId}/reporte`;
  },
};
