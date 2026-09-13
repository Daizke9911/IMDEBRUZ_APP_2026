import React, { useState, useCallback } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router"; // o import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AtletaDashboard from "@/components/atleta/AtletaDashboard";
import EntrenadorDashboard from "@/components/entrenador/EntrenadorDashboard";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();
  const [rolActivo, setRolActivo] = useState<string | null>(null);

  // useFocusEffect se ejecuta cada vez que el Dashboard se muestra en pantalla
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
    }, [])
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