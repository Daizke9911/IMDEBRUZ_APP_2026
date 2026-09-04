import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";
import AgendaAnualView from "@/components/entrenador/agenda/AgendaAnualVista";
import AtletasView from "@/components/entrenador/atletas/AtletasVista";

type SeccionGestion = "nutricion" | "fisicos" | "agenda" | "atletas" | "club";

export default function GestionScreen() {
  const params = useLocalSearchParams<{ seccion?: string }>();
  const { colors, isDark } = useTheme();
  const [seccionActiva, setSeccionActiva] =
    useState<SeccionGestion>("nutricion");

  useEffect(() => {
    if (params.seccion) {
      setSeccionActiva(params.seccion as SeccionGestion);
    }
  }, [params.seccion]);

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      {/* Contenido dinámico según la sección seleccionada desde el menú */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {seccionActiva === "nutricion" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Planes Nutricionales
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Asignación de dietas, macronutrientes y suplementación para
              atletas.
            </Text>
          </View>
        )}

        {seccionActiva === "fisicos" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Planes Físicos y Rutinas
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Carga de microciclos, ejercicios de fuerza, resistencia y
              velocidad.
            </Text>
          </View>
        )}

        {/* VISTA DE AGENDA ANUAL */}
        {seccionActiva === "agenda" && <AgendaAnualView />}

        {seccionActiva === "atletas" && <AtletasView />}

        {seccionActiva === "club" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Información del Club / Instituto
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Configuración de disciplinas, categorías y sedes habilitadas.
            </Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  content: {
    padding: 18,
    paddingBottom: 95,
  },
  card: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
});
