import * as LocalAuthentication from "expo-local-authentication";

export const BiometriaHelper = {
  // Comprobar si el dispositivo soporta y tiene biometría configurada
  esCompatible: async (): Promise<boolean> => {
    const tieneHardware = await LocalAuthentication.hasHardwareAsync();
    const tieneRegistros = await LocalAuthentication.isEnrolledAsync();
    return tieneHardware && tieneRegistros;
  },

  // Solicitar la huella / Face ID
  autenticar: async (
    mensaje = "Confirma tu identidad para ingresar",
  ): Promise<boolean> => {
    try {
      const resultado = await LocalAuthentication.authenticateAsync({
        promptMessage: mensaje,
        fallbackLabel: "Usar contraseña",
        cancelLabel: "Cancelar",
        disableDeviceFallback: false,
      });

      return resultado.success;
    } catch (error) {
      console.error("Error en autenticación biométrica:", error);
      return false;
    }
  },
};
