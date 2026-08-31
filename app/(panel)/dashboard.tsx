import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AtletaDashboard from "@/components/atleta/AtletaDashboard";
import EntrenadorDashboard from "@/components/entrenador/EntrenadorDashboard";

export default function DashboardScreen() {
  const [rolActivo, setRolActivo] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("rol_activo").then((rol) => {
      setRolActivo(rol || "atleta");
    });
  }, []);

  if (!rolActivo) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  return rolActivo === "entrenador" ? (
    <EntrenadorDashboard />
  ) : (
    <AtletaDashboard />
  );
}
