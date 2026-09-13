import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "@/services/api";

export async function descargarYCompartirPdf(
  endpoint: string,
  nombreArchivo: string,
): Promise<void> {
  const token =
    (await SecureStore.getItemAsync("userToken")) ||
    (await AsyncStorage.getItem("userToken"));

  const baseURL = api.defaults.baseURL?.replace(/\/$/, "") || "";
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const fileUri = `${FileSystem.documentDirectory}${nombreArchivo}`;

  const downloadResult = await FileSystem.downloadAsync(
    `${baseURL}${cleanEndpoint}`,
    fileUri,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/pdf",
      },
    },
  );

  if (downloadResult.status !== 200) {
    throw new Error(
      `El servidor respondió con código HTTP ${downloadResult.status}`,
    );
  }

  const isAvailable = await Sharing.isAvailableAsync();
  if (isAvailable) {
    await Sharing.shareAsync(downloadResult.uri, {
      mimeType: "application/pdf",
      dialogTitle: "Guardar o compartir reporte PDF",
      UTI: "com.adobe.pdf",
    });
  }
}
