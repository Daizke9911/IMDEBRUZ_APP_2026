// app/(panel)/progreso.tsx (o la ruta donde resida tu pantalla)
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MotivacionView from "@/components/atleta/motivacion/MotivacionVista";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";
import AtletaNutricionVista from "@/components/atleta/nutricion/AtletaNutricionVista";

import LogrosPersonalesView from "@/components/entrenador/logros/LogrosPersonalesVista";
import LogrosClubView from "@/components/entrenador/logros/LogrosClubVista";
import LogrosAtletasView from "@/components/entrenador/logros/LogrosAtletasVista";
import EntrenadorRankingVista from "@/components/entrenador/logros/EntrenadorRankingVista";

import AtletaLogrosVista from "@/components/atleta/logros/AtletaLogrosVista";
import AtletaRankingVista from "@/components/atleta/logros/AtletaRankingVista";

export default function ProgresoScreen() {
  const params = useLocalSearchParams<{ seccion?: string }>();
  const { colors, isDark } = useTheme();

  const [rolActivo, setRolActivo] = useState<string | null>(null);
  const [seccionActiva, setSeccionActiva] = useState<string>("fisico");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const rol = await AsyncStorage.getItem("rol_activo");
      const rolNormalizado = rol ? rol.toLowerCase().trim() : "atleta";
      setRolActivo(rolNormalizado);

      if (params.seccion) {
        setSeccionActiva(params.seccion);
      } else {
        setSeccionActiva(
          rolNormalizado === "entrenador" ? "personales" : "fisico",
        );
      }
      setLoading(false);
    };
    init();
  }, [params.seccion]);

  if (loading) {
    return (
      <LinearGradient
        colors={colors.screenGradient}
        style={styles.loadingCenter}
      >
        <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />
        <ActivityIndicator size="large" color={colors.primary} />
      </LinearGradient>
    );
  }

  const esEntrenador = rolActivo === "entrenador";

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* VISTAS DE ATLETA */}
        {!esEntrenador && (
          <>
            {seccionActiva === "motivacion" && <MotivacionView />}

            {seccionActiva === "fisico" && (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Plan de Entrenamiento Físico
                </Text>
                <Text style={[styles.cardDesc, { color: colors.subtext }]}>
                  Aquí se mostrarán tus microciclos, series y ejercicios
                  asignados.
                </Text>
              </View>
            )}

            {seccionActiva === "nutricional" && <AtletaNutricionVista />}
            {seccionActiva === "logros" && <AtletaLogrosVista />}
            {seccionActiva === "ranking" && <AtletaRankingVista />}
          </>
        )}

        {/* VISTAS DE ENTRENADOR */}
        {esEntrenador && (
          <>
            {seccionActiva === "personales" && <LogrosPersonalesView />}
            {seccionActiva === "club" && <LogrosClubView />}
            {seccionActiva === "atletas" && <LogrosAtletasView />}
            {seccionActiva === "estadisticas" && <EntrenadorRankingVista />}
          </>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: "relative" },
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  scrollArea: { flex: 1 },
  contentContainer: { padding: 16, paddingBottom: 95 },
  card: { padding: 18, borderRadius: 14, borderWidth: 1, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 6 },
  cardDesc: { fontSize: 13, lineHeight: 18 },
});
