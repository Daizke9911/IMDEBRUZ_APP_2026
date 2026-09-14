import { api } from "./api";
import { PlanNutricionalItem, CumplimientoDia } from "./nutricion.service";

export interface ConsumoItem {
  id: number;
  atleta_id: number;
  tipo_comida: string;
  kcal_totales: number;
  proteinas_totales: number;
  carbohidratos_totales: number;
  grasas_totales: number;
  fecha_consumo: string;
  created_at: string;
}

export interface EvaluacionFisicaItem {
  id: number;
  peso_kg: number;
  estatura_cm: number;
  porcentaje_grasa?: number | null;
  fecha_evaluacion: string;
}

export interface AtletaNutricionDashboardData {
  atleta_id: number;
  plan_activo: PlanNutricionalItem | null;
  meta_kcal: number;
  kcal_consumidas_hoy: number;
  kcal_restantes_hoy: number;
  porcentaje_hoy: number;
  consumos_hoy: ConsumoItem[];
  cumplimiento_semanal: CumplimientoDia[];
  planes_pasados: PlanNutricionalItem[];
  ultima_evaluacion?: EvaluacionFisicaItem | null;
}

export const AtletaNutricionApiService = {
  obtenerMiPlan: async (): Promise<AtletaNutricionDashboardData> => {
    const res = await api.get("/atleta-nutricion/mi-plan");
    return res.data?.data;
  },

  registrarConsumo: async (payload: {
    tipo_comida: string;
    kcal_totales: number;
    fecha_consumo?: string;
  }): Promise<ConsumoItem> => {
    const res = await api.post("/atleta-nutricion/consumos", payload);
    return res.data?.data;
  },

  eliminarConsumo: async (id: number): Promise<void> => {
    await api.delete(`/atleta-nutricion/consumos/${id}`);
  },
};
