import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

type SeccionGestion = "nutricion" | "fisicos" | "agenda" | "atletas" | "club";

export default function GestionScreen() {
  const params = useLocalSearchParams<{ seccion?: string }>();
  const [seccionActiva, setSeccionActiva] =
    useState<SeccionGestion>("nutricion");

  useEffect(() => {
    if (params.seccion) {
      setSeccionActiva(params.seccion as SeccionGestion);
    }
  }, [params.seccion]);

  const tabs: {
    key: SeccionGestion;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    { key: "nutricion", label: "Nutrición", icon: "restaurant-outline" },
    { key: "fisicos", label: "Físicos", icon: "barbell-outline" },
    { key: "agenda", label: "Agenda", icon: "calendar-outline" },
    { key: "atletas", label: "Atletas", icon: "people-outline" },
    { key: "club", label: "Club", icon: "shield-outline" },
  ];

  return (
    <View style={styles.container}>
      {/* MARCA DE AGUA EN EL FONDO */}
      <BackgroundWatermark opacity={0.06} />

      {/* Barra horizontal de pestañas internas */}
      <View style={styles.tabHeader}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {tabs.map((tab) => {
            const activo = seccionActiva === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabButton, activo && styles.tabButtonActive]}
                onPress={() => setSeccionActiva(tab.key)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={tab.icon}
                  size={16}
                  color={activo ? "#0284c7" : "#64748b"}
                />
                <Text
                  style={[styles.tabLabel, activo && styles.tabLabelActive]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Contenido dinámico según la sección seleccionada */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {seccionActiva === "nutricion" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Planes Nutricionales</Text>
            <Text style={styles.cardDesc}>
              Asignación de dietas, macronutrientes y suplementación para
              atletas.
            </Text>
          </View>
        )}

        {seccionActiva === "fisicos" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Planes Físicos y Rutinas</Text>
            <Text style={styles.cardDesc}>
              Carga de microciclos, ejercicios de fuerza, resistencia y
              velocidad.
            </Text>
          </View>
        )}

        {seccionActiva === "agenda" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Agenda y Calendario de Campo</Text>
            <Text style={styles.cardDesc}>
              Planificación de entrenamientos, chequeos médicos y competencias.
            </Text>
          </View>
        )}

        {seccionActiva === "atletas" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Lista de Atletas Registrados</Text>
            <Text style={styles.cardDesc}>
              Directorio técnico, fichas médicas y datos de contacto.
            </Text>
          </View>
        )}

        {seccionActiva === "club" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Información del Club / Instituto
            </Text>
            <Text style={styles.cardDesc}>
              Configuración de disciplinas, categorías y sedes habilitadas.
            </Text>
          </View>
        )}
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
  tabHeader: {
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 10,
    zIndex: 1,
  },
  tabScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    gap: 6,
  },
  tabButtonActive: {
    backgroundColor: "#e0f2fe",
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
  },
  tabLabelActive: {
    color: "#0284c7",
    fontWeight: "700",
  },
  content: {
    padding: 18,
    paddingBottom: 95,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    color: "#64748b",
    lineHeight: 18,
  },
});
