import { api } from "./api";

// ─── Interfaces de Dominio ────────────────────────────────────────────────────

export interface PlanFisicoResultado {
  id: number;
  plan_fisico_prueba_id: number;
  atleta_id: number;
  valor: string | number;
  fecha_registro: string;
  observaciones?: string | null;
  created_at?: string;
}

export interface PlanFisicoPrueba {
  id: number;
  plan_fisico_id: number;
  nombre_prueba: string;
  unidad_medida?: string | null;
  resultados?: PlanFisicoResultado[];
}

export interface PlanFisicoItem {
  id: number;
  entrenador_id: number;
  atleta_id: number;
  nombre_plan: string;
  descripcion?: string | null;
  objetivos?: string | null;
  fecha_inicio: string;
  fecha_fin?: string | null;
  estado: "activo" | "inactivo" | "completado" | "finalizado";
  observaciones?: string | null;
  created_at?: string;
  updated_at?: string;
  atleta?: {
    id: number;
    persona: {
      id: number;
      nombre: string;
      apellido: string;
      cedula?: string | null;
      foto_perfil?: string | null;
    };
  };
  pruebas?: PlanFisicoPrueba[];
}

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface CrearPlanFisicoPayload {
  atleta_id: number;
  nombre_plan: string;
  descripcion?: string | null;
  objetivos?: string | null;
  fecha_inicio: string;
  fecha_fin?: string | null;
  estado?: "activo" | "inactivo" | "completado" | "finalizado";
  observaciones?: string | null;
}

export interface AgregarPruebaPayload {
  nombre_prueba: string;
  unidad_medida?: string | null;
}

export interface RegistrarResultadoPayload {
  atleta_id: number;
  valor: string | number;
  fecha_registro: string;
  observaciones?: string | null;
}

// ─── Servicio ─────────────────────────────────────────────────────────────────

export const FisicoApiService = {
  /**
   * Lista todos los planes.
   * - Para entrenador: pasa atleta_id como parámetro para filtrar por atleta.
   * - Para atleta: el backend filtra automáticamente por el usuario autenticado.
   */
  listarPlanes: async (params?: {
    atleta_id?: number;
    estado?: string;
  }): Promise<PlanFisicoItem[]> => {
    const res = await api.get("/planes-fisicos", { params });
    return res.data?.data || res.data || [];
  },

  /**
   * Detalle completo de un plan (incluye pruebas y sus resultados).
   */
  obtenerPlan: async (planId: number): Promise<PlanFisicoItem> => {
    const res = await api.get(`/planes-fisicos/${planId}`);
    return res.data?.data || res.data;
  },

  /**
   * Historial completo de planes de un atleta específico (vista entrenador).
   */
  obtenerHistorialAtleta: async (
    atletaId: number,
  ): Promise<PlanFisicoItem[]> => {
    const res = await api.get(
      `/planes-fisicos/atleta/${atletaId}/historial`,
    );
    return res.data?.data || res.data || [];
  },

  /**
   * Crear nuevo plan físico para un atleta.
   */
  crearPlan: async (
    payload: CrearPlanFisicoPayload,
  ): Promise<PlanFisicoItem> => {
    const res = await api.post("/planes-fisicos", payload);
    return res.data?.data || res.data;
  },

  /**
   * Editar un plan existente.
   */
  actualizarPlan: async (
    planId: number,
    payload: Partial<CrearPlanFisicoPayload>,
  ): Promise<PlanFisicoItem> => {
    const res = await api.put(`/planes-fisicos/${planId}`, payload);
    return res.data?.data || res.data;
  },

  /**
   * Eliminar un plan (soft delete en el backend).
   */
  eliminarPlan: async (planId: number): Promise<void> => {
    await api.delete(`/planes-fisicos/${planId}`);
  },

  /**
   * Cambiar estado del plan a "finalizado".
   */
  finalizarPlan: async (planId: number): Promise<void> => {
    await api.post(`/planes-fisicos/${planId}/finalizar`);
  },

  /**
   * Agregar una prueba dinámica a un plan.
   */
  agregarPrueba: async (
    planId: number,
    payload: AgregarPruebaPayload,
  ): Promise<PlanFisicoPrueba> => {
    const res = await api.post(`/planes-fisicos/${planId}/pruebas`, payload);
    return res.data?.data || res.data;
  },

  /**
   * Eliminar una prueba de un plan.
   */
  eliminarPrueba: async (
    planId: number,
    pruebaId: number,
  ): Promise<void> => {
    await api.delete(`/planes-fisicos/${planId}/pruebas/${pruebaId}`);
  },

  /**
   * Registrar el resultado de una prueba para un atleta.
   */
  registrarResultado: async (
    planId: number,
    pruebaId: number,
    payload: RegistrarResultadoPayload,
  ): Promise<PlanFisicoResultado> => {
    const res = await api.post(
      `/planes-fisicos/${planId}/pruebas/${pruebaId}/resultados`,
      payload,
    );
    return res.data?.data || res.data;
  },

  /**
   * Eliminar un resultado de prueba.
   */
  eliminarResultado: async (
    planId: number,
    pruebaId: number,
    resultadoId: number,
  ): Promise<void> => {
    await api.delete(
      `/planes-fisicos/${planId}/pruebas/${pruebaId}/resultados/${resultadoId}`,
    );
  },
};
