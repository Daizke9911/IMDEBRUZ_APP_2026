import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Switch, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BiometriaHelper } from "@/utils/biometria";
import { useAlert } from "@/context/AlertContext";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

export default function AjustesScreen() {
  const notify = useAlert();
  const [biometriaActiva, setBiometriaActiva] = useState(false);
  const [hardwareDisponible, setHardwareDisponible] = useState(false);
  const [loadingBiometria, setLoadingBiometria] = useState(true);

  useEffect(() => {
    const verificarEstadoBiometria = async () => {
      try {
        const compatible = await BiometriaHelper.esCompatible();
        const token = await SecureStore.getItemAsync("biometric_token");
        setHardwareDisponible(compatible);
        setBiometriaActiva(compatible && Boolean(token));
      } catch {
        setHardwareDisponible(false);
        setBiometriaActiva(false);
      } finally {
        setLoadingBiometria(false);
      }
    };
    verificarEstadoBiometria();
  }, []);

  const toggleBiometria = async (valor: boolean) => {
    if (valor) {
      const tokenActual = await SecureStore.getItemAsync("userToken");
      if (!tokenActual) {
        notify.error("Error", "No se detectó un token de sesión válido.");
        return;
      }

      const confirmado = await BiometriaHelper.autenticar(
        "Confirma tu huella o rostro para habilitar el acceso biométrico",
      );

      if (confirmado) {
        await SecureStore.setItemAsync("biometric_token", tokenActual);
        await AsyncStorage.setItem("biometria_preguntada", "true");
        setBiometriaActiva(true);
        notify.success(
          "¡Acceso Biométrico Activo!",
          "Ahora puedes ingresar rápidamente con tu huella o rostro en tus próximos inicios de sesión.",
        );
      }
    } else {
      await SecureStore.deleteItemAsync("biometric_token");
      setBiometriaActiva(false);
      notify.info(
        "Biometría Desactivada",
        "Se ha deshabilitado el acceso rápido en este dispositivo.",
      );
    }
  };

  return (
    <View style={styles.container}>
      <BackgroundWatermark opacity={0.06} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* SECCIÓN: SEGURIDAD */}
        <Text style={styles.sectionTitle}>Seguridad y Acceso</Text>
        <View style={styles.card}>
          <View style={styles.optionRow}>
            <View style={styles.optionInfo}>
              <View style={styles.iconCircle}>
                <Ionicons name="finger-print" size={22} color="#0284c7" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionTitle}>Acceso Biométrico</Text>
                <Text style={styles.optionSub}>
                  {hardwareDisponible
                    ? "Iniciar sesión rápidamente con huella o rostro"
                    : "Sensor biométrico no disponible en este dispositivo"}
                </Text>
              </View>
            </View>

            <Switch
              value={biometriaActiva}
              onValueChange={toggleBiometria}
              disabled={!hardwareDisponible || loadingBiometria}
              trackColor={{ false: "#cbd5e1", true: "#bae6fd" }}
              thumbColor={biometriaActiva ? "#0284c7" : "#f1f5f9"}
            />
          </View>
        </View>

        {/* SECCIÓN: INFORMACIÓN DE LA APP */}
        <Text style={styles.sectionTitle}>Información del Sistema</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Versión</Text>
            <Text style={styles.infoValue}>1.0.0 (Olympus 2026)</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Plataforma</Text>
            <Text style={styles.infoValue}>IMDEBRUZ Móvil</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  scrollArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    padding: 16,
    paddingBottom: 95,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 8,
    marginTop: 10,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0f172a",
  },
  optionSub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
  },
  infoValue: {
    fontSize: 13,
    color: "#0f172a",
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 10,
  },
});
