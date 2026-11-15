import React, { useState, useCallback, useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AtletaDashboard from "@/components/atleta/AtletaDashboard";
import EntrenadorDashboard from "@/components/entrenador/EntrenadorDashboard";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();
  const { modo, ts } = useLocalSearchParams<{ modo?: string; ts?: string }>();
  const [rolActivo, setRolActivo] = useState<string | null>(null);

  // Si _layout.tsx envía el nuevo rol por parámetros estando ya en el Dashboard, actualiza de inmediato
  useEffect(() => {
    if (modo) {
      setRolActivo(String(modo).toLowerCase().trim());
    }
  }, [modo, ts]);

  // Se ejecuta al entrar a la vista o cuando cambian los parámetros de cambio de rol
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      AsyncStorage.getItem("rol_activo").then((rol) => {
        if (isMounted) {
          setRolActivo(rol ? rol.toLowerCase().trim() : "atleta");
        }
      });

      return () => {
        isMounted = false;
      };
    }, [modo, ts]),
  );

  if (!rolActivo) {
    return (
      <LinearGradient
        colors={colors.screenGradient}
        style={styles.containerCenter}
      >
        <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />
        <ActivityIndicator size="large" color={colors.primary} />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      {rolActivo === "entrenador" ? (
        <EntrenadorDashboard key={`entrenador-${ts ?? "init"}`} />
      ) : (
        <AtletaDashboard key={`atleta-${ts ?? "init"}`} />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  containerCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
