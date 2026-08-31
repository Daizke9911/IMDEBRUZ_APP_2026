import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BiometriaHelper } from "@/utils/biometria";

export default function PerfilScreen() {
  const [biometriaActiva, setBiometriaActiva] = useState(false);
  const [hardwareDisponible, setHardwareDisponible] = useState(false);

  useEffect(() => {
    const verificarEstadoBiometria = async () => {
      const compatible = await BiometriaHelper.esCompatible();
      const token = await SecureStore.getItemAsync("biometric_token");
      setHardwareDisponible(compatible);
      setBiometriaActiva(compatible && Boolean(token));
    };
    verificarEstadoBiometria();
  }, []);

  const toggleBiometria = async (valor: boolean) => {
    if (valor) {
      // Activar biometría
      const tokenActual = await SecureStore.getItemAsync("userToken");
      if (!tokenActual) {
        Alert.alert("Error", "No se detectó un token de sesión válido.");
        return;
      }

      const confirmado = await BiometriaHelper.autenticar(
        "Confirma tu huella o rostro para habilitar el acceso biométrico",
      );

      if (confirmado) {
        await SecureStore.setItemAsync("biometric_token", tokenActual);
        await AsyncStorage.setItem("biometria_preguntada", "true");
        setBiometriaActiva(true);
        Alert.alert("Éxito", "Acceso biométrico activado correctamente.");
      }
    } else {
      // Desactivar biometría
      await SecureStore.deleteItemAsync("biometric_token");
      setBiometriaActiva(false);
      Alert.alert("Desactivado", "Se ha removido el acceso biométrico.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Seguridad y Acceso</Text>

      <View style={styles.card}>
        <View style={styles.optionRow}>
          <View style={styles.optionInfo}>
            <View style={styles.iconCircle}>
              <Ionicons name="finger-print" size={22} color="#0284c7" />
            </View>
            <View>
              <Text style={styles.optionTitle}>Acceso Biométrico</Text>
              <Text style={styles.optionSub}>
                {hardwareDisponible
                  ? "Iniciar sesión con huella o rostro"
                  : "Hardware no disponible en el dispositivo"}
              </Text>
            </View>
          </View>

          <Switch
            value={biometriaActiva}
            onValueChange={toggleBiometria}
            disabled={!hardwareDisponible}
            trackColor={{ false: "#cbd5e1", true: "#bae6fd" }}
            thumbColor={biometriaActiva ? "#0284c7" : "#f1f5f9"}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 20,
    paddingBottom: 90,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 16,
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
    maxWidth: 200,
  },
});
