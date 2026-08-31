import React, { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet, Image, Text } from "react-native";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService } from "@/services/auth.service";

export default function InitialIndexScreen() {
  const router = useRouter();

  useEffect(() => {
    const verificarSesion = async () => {
      try {
        const token = await SecureStore.getItemAsync("userToken");
        const rol = await AsyncStorage.getItem("rol_activo");

        if (!token) {
          router.replace("/(auth)/login");
          return;
        }

        // Validación con el backend
        try {
          const dataUser = await AuthService.getUser();
          const persona = dataUser?.usuario?.persona;
          const rolFinal =
            rol || (dataUser?.roles?.[0]?.toLowerCase() ?? "atleta");

          router.replace({
            pathname: "/(panel)/dashboard",
            params: {
              persona_id: persona?.id,
              nombre: persona?.nombre || persona?.nombres,
              apellido: persona?.apellido || persona?.apellidos,
              rol: rolFinal,
            },
          });
        } catch (error: any) {
          // Token revocado o inválido (401)
          if (error.response?.status === 401) {
            await SecureStore.deleteItemAsync("userToken");
            await AsyncStorage.removeItem("userToken");
            await AsyncStorage.removeItem("rol_activo");
            router.replace("/(auth)/login");
          } else {
            // Fallo de red/offline: Permite el ingreso con la información en caché local
            const personaId = await AsyncStorage.getItem("persona_id");
            const nombre = await AsyncStorage.getItem("nombre");
            const apellido = await AsyncStorage.getItem("apellido");

            router.replace({
              pathname: "/(panel)/dashboard",
              params: {
                persona_id: personaId || "",
                nombre: nombre || "",
                apellido: apellido || "",
                rol: rol || "atleta",
              },
            });
          }
        }
      } catch {
        router.replace("/(auth)/login");
      }
    };

    verificarSesion();
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require("@/assets/images/logo_recordato_imdebruz_azul.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <ActivityIndicator size="large" color="#0284c7" style={styles.loader} />
      <Text style={styles.loadingText}>Iniciando Olympus 2026...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  loader: {
    marginVertical: 12,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
    letterSpacing: 0.5,
  },
});
