import { api } from "./api";

export interface MensajeChat {
  id: string;
  rol: "usuario" | "asistente";
  texto: string;
  fecha: string;
}

export const ChatbotApiService = {
  enviarMensaje: async (
    mensaje: string,
    historial: { rol: "usuario" | "asistente"; texto: string }[],
  ): Promise<string> => {
    const res = await api.post("/chatbot/mensaje", {
      mensaje,
      historial,
    });
    return res.data?.data?.respuesta || "No se pudo obtener una respuesta.";
  },
};
