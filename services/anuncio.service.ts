import { api } from "./api";

export interface AnuncioItem {
  id: number;
  titulo: string;
  descripcion: string;
  ruta_imagen?: string | null;
  imagen_url?: string | null;
  tipo?: "info" | "advertencia" | "exito";
  url_accion?: string | null;
  esta_activo: boolean;
  expira_el?: string | null;
  created_at: string;
}

export const AnuncioApiService = {
  obtenerActivos: async (): Promise<AnuncioItem[]> => {
    try {
      const res = await api.get("/anuncio");
      const items = res.data?.data?.data || res.data?.data || [];
      return Array.isArray(items) ? items : [];
    } catch (error) {
      console.warn("Aviso al cargar anuncios:", error);
      return [];
    }
  },
};
