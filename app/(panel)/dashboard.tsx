import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AtletaDashboard from "@/components/atleta/AtletaDashboard";
import EntrenadorDashboard from "@/components/entrenador/EntrenadorDashboard";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

export default function DashboardScreen() {
  const [rolActivo, setRolActivo] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("rol_activo").then((rol) => {
      setRolActivo(rol ? rol.toLowerCase().trim() : "atleta");
    });
  }, []);

  if (!rolActivo) {
    return (
      <View style={styles.containerCenter}>
        <BackgroundWatermark opacity={0.06} />
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Marca de agua global para el dashboard */}
      <BackgroundWatermark opacity={0.06} />

      {/* Renderizado condicional del panel */}
      {rolActivo === "entrenador" ? (
        <EntrenadorDashboard />
      ) : (
        <AtletaDashboard />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  containerCenter: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
  },
});
