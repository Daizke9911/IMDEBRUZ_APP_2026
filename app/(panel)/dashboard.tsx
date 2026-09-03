import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AtletaDashboard from "@/components/atleta/AtletaDashboard";
import EntrenadorDashboard from "@/components/entrenador/EntrenadorDashboard";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();
  const [rolActivo, setRolActivo] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("rol_activo").then((rol) => {
      setRolActivo(rol ? rol.toLowerCase().trim() : "atleta");
    });
  }, []);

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
        <EntrenadorDashboard />
      ) : (
        <AtletaDashboard />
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
